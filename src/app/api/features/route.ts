import { NextResponse } from "next/server";
import clientPromise from "@/src/lib/mongo";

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
