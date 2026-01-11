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

    // Get all riddles
    const riddles = await riddlesCollection.find({}).toArray();

    // Mark solved riddles
    const solvedRiddleIds = (team.solvedRiddles || []).map((id: ObjectId) =>
      id.toString()
    );
    const riddlesWithStatus = riddles.map((r) => ({
      id: r._id.toString(),
      name: r.name,
      description: r.description,
      points: r.points || [],
      resources: r.resources,
      solved: solvedRiddleIds.includes(r._id.toString()),
    }));

    return NextResponse.json({ riddles: riddlesWithStatus });
  } catch (error) {
    console.error("Error fetching riddles:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
