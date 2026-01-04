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

    const { questionId, answer } = await request.json();

    if (!questionId || !answer) {
      return NextResponse.json(
        { error: "Question ID and answer required" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();
    const teamsCollection = db.collection("teams");
    const questionsCollection = db.collection("questions");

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
    const solvedQuestions = (team.solvedQuestions || []).map((id: ObjectId) =>
      id.toString()
    );
    if (solvedQuestions.includes(questionId)) {
      return NextResponse.json(
        { error: "Question already solved by your team" },
        { status: 400 }
      );
    }

    // Get question
    const question = await questionsCollection.findOne({
      _id: new ObjectId(questionId),
    });
    if (!question) {
      return NextResponse.json(
        { error: "Question not found" },
        { status: 404 }
      );
    }

    // Check answer
    if (answer.trim().toLowerCase() !== question.flag.toLowerCase()) {
      return NextResponse.json({ error: "Incorrect answer" }, { status: 400 });
    }

    // Update team: add to solvedQuestions, update points
    const newPointsEarned = (team.pointsEarned || 0) + question.points;
    const newCurrentPoints = (team.currentPoints || 0) + question.points;

    await teamsCollection.updateOne(
      { _id: team._id },
      {
        $addToSet: { solvedQuestions: new ObjectId(questionId) },
        $set: {
          pointsEarned: newPointsEarned,
          currentPoints: newCurrentPoints,
          updatedAt: new Date(),
        },
      }
    );

    // Update question: add team to solvedBy
    await questionsCollection.updateOne(
      { _id: new ObjectId(questionId) },
      { $addToSet: { solvedBy: team._id } }
    );

    return NextResponse.json({
      success: true,
      message: "Correct answer! Points awarded.",
      points: question.points,
    });
  } catch (error) {
    console.error("Error submitting answer:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
