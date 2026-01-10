import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { ObjectId } from "mongodb";
import { auth } from "@/src/lib/auth";
import clientPromise from "@/src/lib/mongo";
import type { Team } from "@/src/models/team.model";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: "Challenge ID is required" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();
    const debugChallengesCollection = db.collection("debugchallenges");

    const challenge = await debugChallengesCollection.findOne({ id });

    if (!challenge) {
      return NextResponse.json(
        { error: "Debug challenge not found" },
        { status: 404 }
      );
    }

    // Check if user's team has solved this challenge and get their score
    let isSolved = false;
    let earnedScore = 0;
    const session = await auth.api.getSession({ headers: request.headers });
    if (session?.user?.teamId) {
      const teamsCollection = db.collection<Team>("teams");
      const team = await teamsCollection.findOne({
        _id: new ObjectId(session.user.teamId),
      });
      isSolved =
        team?.solvedDebugChallenges?.some(
          (challengeId) => challengeId.toString() === challenge._id.toString()
        ) ?? false;

      // Get their earned score from solvedBy
      if (isSolved) {
        const solvedEntry = challenge.solvedBy?.find(
          (entry: { team: mongoose.Types.ObjectId; score: number }) =>
            entry.team.toString() === session.user.teamId
        );
        earnedScore = solvedEntry?.score || 0;
      }
    }

    const challengeWithDetails = {
      id: challenge.id,
      title: challenge.title,
      description: challenge.description,
      language: challenge.language,
      debugCode: challenge.debugCode,
      sampleInput: challenge.sampleInput,
      sampleOutput: challenge.sampleOutput,
      points: challenge.points,
      isSolved,
      earnedScore,
      solvedBy: (challenge.solvedBy || []).map(
        (entry: { team: mongoose.Types.ObjectId; score: number }) => ({
          team: entry.team.toString(),
          score: entry.score,
        })
      ),
    };

    return NextResponse.json(challengeWithDetails);
  } catch (error) {
    console.error("Error fetching debug challenge:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
