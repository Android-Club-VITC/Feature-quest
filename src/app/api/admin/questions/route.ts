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

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session?.user?.id || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { title, description, points, category, flag } = await request.json();

    if (!title || !description || !points || !category || !flag) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();
    const questionsCollection = db.collection("questions");

    // Check if question with same title already exists
    const existingQuestion = await questionsCollection.findOne({ title });
    if (existingQuestion) {
      return NextResponse.json(
        { error: "Question with this title already exists" },
        { status: 400 }
      );
    }

    const newQuestion = {
      title: title.trim(),
      description: description.trim(),
      points: parseInt(points),
      category,
      flag: flag.trim(),
      solvedBy: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await questionsCollection.insertOne(newQuestion);

    return NextResponse.json({
      success: true,
      question: {
        id: result.insertedId.toString(),
        ...newQuestion,
      },
    });
  } catch (error) {
    console.error("Error creating question:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
