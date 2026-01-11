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
        let purchasedByTeams: Array<{
          id: string;
          name: string;
          purchasePrice: number;
          purchasedAt: string;
        }> = [];

        if (feature.type === "advanced" && feature.owningTeam) {
          // For advanced features, show single owning team
          const team = await teamsCollection.findOne({
            _id: feature.owningTeam,
          });
          owningTeamName = team ? team.name : null;
        } else if (feature.type === "normal") {
          // For normal features, show all teams that purchased it
          const purchases = await db
            .collection("featurepurchases")
            .find({
              feature: feature._id,
            })
            .toArray();

          const teamIds = purchases.map((purchase) => purchase.team);
          const teams = await teamsCollection
            .find({
              _id: { $in: teamIds },
            })
            .toArray();

          purchasedByTeams = teams.map((team) => ({
            id: team._id.toString(),
            name: team.name,
            purchasePrice:
              purchases.find((p) => p.team.toString() === team._id.toString())
                ?.purchasePrice || feature.initialPrice,
            purchasedAt: purchases.find(
              (p) => p.team.toString() === team._id.toString()
            )?.purchasedAt,
          }));
        }

        return {
          id: feature._id.toString(),
          feature: feature.feature,
          type: feature.type,
          owningTeam: owningTeamName,
          purchasedByTeams: purchasedByTeams,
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

    if (feature.type === "advanced") {
      // Advanced features: single ownership logic (keep existing)
      if (feature.status !== "available") {
        return NextResponse.json(
          { error: "Feature not available for purchase" },
          { status: 400 }
        );
      }
    } else {
      // Normal features: check if team already purchased this feature
      const existingPurchase = await db.collection("featurepurchases").findOne({
        feature: feature._id,
        team: team._id,
      });

      if (existingPurchase) {
        return NextResponse.json(
          { error: "Your team has already purchased this feature" },
          { status: 400 }
        );
      }
    }

    if (team.currentPoints < feature.initialPrice) {
      return NextResponse.json(
        { error: "Insufficient points" },
        { status: 400 }
      );
    }

    // Deduct points from team
    await teamsCollection.updateOne(
      { _id: team._id },
      { $inc: { currentPoints: -feature.initialPrice } }
    );

    if (feature.type === "advanced") {
      // Advanced features: single ownership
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
    } else {
      // Normal features: create purchase record, keep feature available
      await db.collection("featurepurchases").insertOne({
        feature: feature._id,
        team: team._id,
        purchasePrice: feature.initialPrice,
        purchasedAt: new Date(),
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error buying feature:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
