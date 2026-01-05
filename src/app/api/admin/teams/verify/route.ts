import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import clientPromise from "@/src/lib/mongo";

export async function POST(request: Request) {
  try {
    const { teamId, isVerified } = await request.json();

    if (!teamId) {
      return NextResponse.json(
        { error: "Team ID is required" },
        { status: 400 }
      );
    }

    // Update team verification status
    const client = await clientPromise;
    const db = client.db();
    const teamsCollection = db.collection("teams");
    const result = await teamsCollection.updateOne(
      { _id: new ObjectId(teamId) },
      { $set: { isVerified: isVerified } }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: `Team ${isVerified ? "verified" : "unverified"} successfully`,
    });
  } catch (error) {
    console.error("Error updating team verification:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
