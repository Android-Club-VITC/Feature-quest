import { NextResponse } from "next/server";
import clientPromise from "@/src/lib/mongo";

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db();
    const debugChallengesCollection = db.collection("debugchallenges");

    const debugChallenges = await debugChallengesCollection.find({}).toArray();

    const debugChallengesWithDetails = debugChallenges.map((challenge) => ({
      id: challenge.id,
      _id: challenge._id.toString(),
      title: challenge.title,
      description: challenge.description,
      language: challenge.language,
      debugCode: challenge.debugCode,
      sampleInput: challenge.sampleInput,
      sampleOutput: challenge.sampleOutput,
      points: challenge.points,
      solvedBy: (challenge.solvedBy || []).map(
        (entry: { team: string; score: number }) => ({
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
