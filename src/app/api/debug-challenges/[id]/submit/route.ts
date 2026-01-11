import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { auth } from "@/src/lib/auth";
import clientPromise from "@/src/lib/mongo";
import type { Team } from "@/src/models/team.model";
import type { DebugChallenge } from "@/src/models/debugChallenge.model";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = session.user;
    if (!user.teamId) {
      return NextResponse.json(
        { error: "User not in a team" },
        { status: 400 }
      );
    }

    const { code } = await request.json();
    console.log("Received code from frontend:", code);
    console.log("Code length:", code?.length);
    console.log("Code (JSON):", JSON.stringify(code));

    if (!code) {
      return NextResponse.json({ error: "Code is required" }, { status: 400 });
    }

    // Check if team has already solved this challenge
    const client = await clientPromise;
    const db = client.db();
    const teamsCollection = db.collection<Team>("teams");
    const debugChallengesCollection =
      db.collection<DebugChallenge>("debugchallenges");

    const challenge = await debugChallengesCollection.findOne({ id });
    if (!challenge) {
      return NextResponse.json(
        { error: "Challenge not found" },
        { status: 404 }
      );
    }

    const team = await teamsCollection.findOne({
      _id: new ObjectId(user.teamId),
    });

    const alreadySolved = team?.solvedDebugChallenges?.some(
      (challengeId) => challengeId.toString() === challenge._id.toString()
    );

    if (alreadySolved) {
      return NextResponse.json(
        { error: "Challenge already solved by your team" },
        { status: 403 }
      );
    }
    console.log("Submitting code to debug server for challenge ID:", id);
    // Call the debug platform server
    const debugServerUrl = process.env.DEBUG_SERVER_URL;
    if (!debugServerUrl) {
      return NextResponse.json(
        { error: "Debug server not configured" },
        { status: 500 }
      );
    }

    const response = await fetch(`${debugServerUrl}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        challengeId: id,
        submittedCode: code,
      }),
    });
    console.log("Debug server response status:", response.status);
    if (!response.ok) {
      const error = await response.text();
      return NextResponse.json(
        { error: `Debug server error: ${error}` },
        { status: response.status }
      );
    }

    const result = await response.json();

    // If testcases failed, return immediately
    if (result.testcases?.status !== "passed") {
      return NextResponse.json(result);
    }

    // Testcases passed - calculate partial score based on similarity
    const maxPoints = challenge.points;
    let similarityScore = result.similarity?.score || 0;
    const similarityThreshold = result.similarity?.threshold || 70;

    if (similarityScore < similarityThreshold) {
      similarityScore = similarityScore * 0.9;
    }
    const earnedPoints = Math.round((maxPoints * similarityScore) / 100);

    // Update team's score and add to solvedDebugChallenges
    await teamsCollection.updateOne(
      { _id: new ObjectId(user.teamId) },
      {
        $inc: { currentPoints: earnedPoints, pointsEarned: earnedPoints },
        $push: { solvedDebugChallenges: challenge._id },
      }
    );

    // Add to solvedBy with their earned score
    const alreadyInSolvedBy =
      challenge.solvedBy?.some(
        (s) => s.team.toString() === user.teamId!.toString()
      ) ?? false;
    if (!alreadyInSolvedBy) {
      await debugChallengesCollection.updateOne(
        { id: id },
        {
          $push: {
            solvedBy: { team: new ObjectId(user.teamId), score: earnedPoints },
          },
        }
      );
    }

    // Add earned points info to response
    return NextResponse.json({
      ...result,
      points: {
        earned: earnedPoints,
        max: maxPoints,
        percentage: similarityScore,
      },
    });
  } catch (error) {
    console.error("Error in debug submit:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
