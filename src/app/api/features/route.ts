import { NextResponse } from "next/server";
import clientPromise from "@/src/lib/mongo";
import { getSession } from "@/src/lib/auth-server";
import { ObjectId } from "mongodb";

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db();
    const featuresCollection = db.collection("features");
    const teamsCollection = db.collection("teams");

    const features = await featuresCollection
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    const featuresWithDetails = await Promise.all(
      features.map(async (feature) => {
        let owningTeamName = null;
        if (feature.owningTeam) {
          const team = await teamsCollection.findOne({
            _id: feature.owningTeam,
          });
          owningTeamName = team ? team.name : null;
        }
        return {
          id: feature._id.toString(),
          feature: feature.feature,
          type: feature.type,
          owningTeam: owningTeamName,
          initialPrice: feature.initialPrice,
          biddedPrice: feature.biddedPrice,
          status: feature.status,
          createdAt: feature.createdAt,
          updatedAt: feature.updatedAt,
        };
      })
    );

    return NextResponse.json({ features: featuresWithDetails });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch features" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { featureId } = await request.json();
    if (!featureId) {
      return NextResponse.json(
        { error: "Feature ID required" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();
    const featuresCollection = db.collection("features");
    const teamsCollection = db.collection("teams");

    const feature = await featuresCollection.findOne({
      _id: new ObjectId(featureId),
    });
    if (!feature) {
      return NextResponse.json({ error: "Feature not found" }, { status: 404 });
    }

    if (feature.type !== "normal" || feature.status !== "available") {
      return NextResponse.json(
        { error: "Feature not available for purchase" },
        { status: 400 }
      );
    }

    // Find user's team
    const userId = new ObjectId(session.user.id);
    const team = await teamsCollection.findOne({
      $or: [{ members: userId }, { teamleadId: userId }],
    });

    if (!team) {
      return NextResponse.json(
        { error: "User not in a team" },
        { status: 400 }
      );
    }

    if (team.currentPoints < feature.initialPrice) {
      return NextResponse.json(
        { error: "Insufficient points" },
        { status: 400 }
      );
    }

    // Deduct points and assign feature
    await teamsCollection.updateOne(
      { _id: team._id },
      { $inc: { currentPoints: -feature.initialPrice } }
    );

    await featuresCollection.updateOne(
      { _id: feature._id },
      {
        $set: {
          owningTeam: team._id,
          status: "purchased",
          updatedAt: new Date(),
        },
      }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error buying feature:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }

}




