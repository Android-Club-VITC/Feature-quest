import { NextResponse } from "next/server";
import { getSession } from "@/src/lib/auth-server";
import clientPromise from "@/src/lib/mongo";

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.user?.id || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const client = await clientPromise;
    const db = client.db();
    const questionsCollection = db.collection("questions");

    const questions = await questionsCollection.find({}).toArray();

    const questionsWithDetails = questions.map((question) => ({
      id: question._id.toString(),
      title: question.title,
      description: question.description,
      points: question.points,
      category: question.category,
      solvedBy: (question.solvedBy || []).map((id: any) => id.toString()),
    }));

    return NextResponse.json({ questions: questionsWithDetails });
  } catch (error) {
    console.error("Error fetching questions:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
