import { NextResponse } from "next/server";
import { getSession } from "@/src/lib/auth-server";
import clientPromise from "@/src/lib/mongo";
import { ObjectId } from "mongodb";

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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

    // Get all questions
    const questions = await questionsCollection.find({}).toArray();

    // Mark solved questions
    const solvedQuestionIds = (team.solvedQuestions || []).map((id: ObjectId) =>
      id.toString()
    );
    const questionsWithStatus = questions.map((q) => ({
      _id: q._id.toString(),
      title: q.title,
      description: q.description,
      objective: q.objective,
      notes: q.notes,
      hints: q.hints || [],
      points: q.points,
      category: q.category,
      resources: q.resources || [],
      solved: solvedQuestionIds.includes(q._id.toString()),
    }));

    return NextResponse.json({ questions: questionsWithStatus });
  } catch (error) {
    console.error("Error fetching questions:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
