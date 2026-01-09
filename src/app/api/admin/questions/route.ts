import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { Question } from "@/src/models/question.model";
import clientPromise from "@/src/lib/mongo";




export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db();
    const questionsCollection = db.collection("questions");

    const questions = await questionsCollection.find({}).toArray();

    const questionsWithDetails = questions.map((question) => ({
      id: question._id.toString(),
      title: question.title,
      description: question.description,
      objective: question.objective,
      notes: question.notes,
      hints: question.hints || [],
      points: question.points,
      category: question.category,
      resources: question.resources || [],
      solvedBy: (question.solvedBy || []).map((id: mongoose.Types.ObjectId) =>
        id.toString()
      ),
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
    const {
      title,
      description,
      points,
      category,
      flag,
      resources,
      objective,
      notes,
      hints,
    } = await request.json();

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
      objective: objective?.trim() || undefined,
      notes: notes?.trim() || undefined,
      hints: hints || [],
      points: parseInt(points),
      category,
      flag: flag.trim(),
      resources: resources || [],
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

export async function PUT(request: Request) {
  try {
    const {
      id,
      title,
      description,
      points,
      category,
      flag,
      resources,
      objective,
      notes,
      hints,
    } = await request.json();

    if (!id) {
      return NextResponse.json(
        { error: "Question ID is required" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();
    const questionsCollection = db.collection("questions");

    const updateData: Partial<Question> = {
      updatedAt: new Date(),
    };

    if (title !== undefined) updateData.title = title.trim();
    if (description !== undefined) updateData.description = description.trim();
    if (points !== undefined) updateData.points = parseInt(points);
    if (category !== undefined) updateData.category = category;
    if (objective !== undefined)
      updateData.objective = objective?.trim() || undefined;
    if (notes !== undefined) updateData.notes = notes?.trim() || undefined;
    if (hints !== undefined) updateData.hints = hints;
    if (flag !== undefined) updateData.flag = flag.trim();
    if (resources !== undefined) updateData.resources = resources;

    const result = await questionsCollection.updateOne(
      { _id: new mongoose.Types.ObjectId(id) },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: "Question not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Question updated successfully",
    });
  } catch (error) {
    console.error("Error updating question:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Question ID is required" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();
    const questionsCollection = db.collection("questions");

    const result = await questionsCollection.deleteOne({
      _id: new mongoose.Types.ObjectId(id),
    });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: "Question not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Question deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting question:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}



