import { NextResponse } from "next/server";
import mongoose from "mongoose";
import DebugChallenge from "@/src/models/debugChallenge.model";
import clientPromise from "@/src/lib/mongo";

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db();
    const debugChallengesCollection = db.collection("debugchallenges");

    const debugChallenges = await debugChallengesCollection.find({}).toArray();

    const debugChallengesWithDetails = debugChallenges.map((challenge) => ({
      id: challenge.id,
      title: challenge.title,
      description: challenge.description,
      language: challenge.language,
      debugCode: challenge.debugCode,
      sampleInput: challenge.sampleInput,
      sampleOutput: challenge.sampleOutput,
      points: challenge.points,
      solvedBy: (challenge.solvedBy || []).map(
        (entry: { team: mongoose.Types.ObjectId; score: number }) => ({
          team: entry.team.toString(),
          score: entry.score,
        })
      ),
    }));

    return NextResponse.json({ debugChallenges: debugChallengesWithDetails });
  } catch (error) {
    console.error("Error fetching debug challenges:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const {
      id,
      title,
      description,
      language,
      debugCode,
      sampleInput,
      sampleOutput,
      points,
    } = await request.json();

    if (
      !id ||
      !title ||
      !description ||
      !language ||
      !debugCode ||
      !sampleInput ||
      !sampleOutput ||
      !points
    ) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();
    const debugChallengesCollection = db.collection("debugchallenges");

    // Check if id already exists
    const existing = await debugChallengesCollection.findOne({ id });
    if (existing) {
      return NextResponse.json(
        { error: "Debug challenge with this ID already exists" },
        { status: 400 }
      );
    }

    const newChallenge = {
      id,
      title,
      description,
      language,
      debugCode,
      sampleInput,
      sampleOutput,
      points: Number(points),
      solvedBy: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await debugChallengesCollection.insertOne(newChallenge);

    return NextResponse.json({
      message: "Debug challenge created successfully",
    });
  } catch (error) {
    console.error("Error creating debug challenge:", error);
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
      language,
      debugCode,
      sampleInput,
      sampleOutput,
      points,
    } = await request.json();

    if (
      !id ||
      !title ||
      !description ||
      !language ||
      !debugCode ||
      !sampleInput ||
      !sampleOutput ||
      !points
    ) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();
    const debugChallengesCollection = db.collection("debugchallenges");

    const updateData = {
      title,
      description,
      language,
      debugCode,
      sampleInput,
      sampleOutput,
      points: Number(points),
      updatedAt: new Date(),
    };

    const result = await debugChallengesCollection.updateOne(
      { id },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: "Debug challenge not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Debug challenge updated successfully",
    });
  } catch (error) {
    console.error("Error updating debug challenge:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();
    const debugChallengesCollection = db.collection("debugchallenges");

    const result = await debugChallengesCollection.deleteOne({ id });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: "Debug challenge not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Debug challenge deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting debug challenge:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
