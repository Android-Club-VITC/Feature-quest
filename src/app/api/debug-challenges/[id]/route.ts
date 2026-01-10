import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import clientPromise from "@/src/lib/mongo";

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

    const challengeWithDetails = {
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
