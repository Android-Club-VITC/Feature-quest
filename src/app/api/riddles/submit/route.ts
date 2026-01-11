import { NextResponse } from "next/server";
import { getSession } from "@/src/lib/auth-server";
import clientPromise from "@/src/lib/mongo";
import { ObjectId } from "mongodb";

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { riddleId, answer } = await request.json();

    if (!riddleId || !answer) {
      return NextResponse.json(
        { error: "Riddle ID and answer required" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();
    const teamsCollection = db.collection("teams");
    const riddlesCollection = db.collection("riddles");

    // Get user's team
    const team = await teamsCollection.findOne({
      members: new ObjectId(session.user.id),
      isVerified: true,
    });

    if (!team) {
      return NextResponse.json(
        { error: "Team not found or not verified" },
        { status: 404 }
      );
    }

    // Check if already solved
    const solvedRiddles = (team.solvedRiddles || []).map((id: ObjectId) =>
      id.toString()
    );
    if (solvedRiddles.includes(riddleId)) {
      return NextResponse.json(
        { error: "Riddle already solved by your team" },
        { status: 400 }
      );
    }

    // Get riddle
    const riddle = await riddlesCollection.findOne({
      _id: new ObjectId(riddleId),
    });
    if (!riddle) {
      return NextResponse.json({ error: "Riddle not found" }, { status: 404 });
    }

    // Check answer (case insensitive)
    if (answer.trim().toLowerCase() !== riddle.answer.toLowerCase()) {
      return NextResponse.json({ error: "Incorrect answer" }, { status: 400 });
    }

    // Award points - use the riddle's point value
    const pointsAwarded = riddle.points;

    // Update team: add to solvedRiddles, update points
    const newPointsEarned = (team.pointsEarned || 0) + pointsAwarded;
    const newCurrentPoints = (team.currentPoints || 0) + pointsAwarded;

    await teamsCollection.updateOne(
      { _id: team._id },
      {
        $addToSet: { solvedRiddles: new ObjectId(riddleId) },
        $set: {
          pointsEarned: newPointsEarned,
          currentPoints: newCurrentPoints,
          updatedAt: new Date(),
        },
      }
    );

    // Update riddle: add team to solvedBy
    await riddlesCollection.updateOne(
      { _id: new ObjectId(riddleId) },
      { $addToSet: { solvedBy: team._id } }
    );

    return NextResponse.json({
      success: true,
      message: "Correct answer! Points awarded.",
      points: pointsAwarded,
    });
  } catch (error) {
    console.error("Error submitting riddle answer:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
