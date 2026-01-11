import { NextResponse } from "next/server";
import clientPromise from "@/src/lib/mongo";
import { ObjectId } from "mongodb";

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db();
    const featuresCollection = db.collection("features");
    const teamsCollection = db.collection("teams");

    const features = await featuresCollection.find({}).toArray();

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
    console.error("Error fetching features:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const { feature, type, initialPrice, status } = await request.json();

    if (!feature || !initialPrice || !type) {
      return NextResponse.json(
        { error: "Feature name, type, and price are required" },
        { status: 400 }
      );
    }

    const validTypes = ["advanced", "normal"];
    if (!validTypes.includes(type)) {
      return NextResponse.json(
        { error: "Invalid type. Must be advanced or normal" },
        { status: 400 }
      );
    }

    const validStatuses = [
      "bidding",
      "owned",
      "not_released",
      "available",
      "purchased",
    ];
    if (status && !validStatuses.includes(status)) {
      return NextResponse.json(
        {
          error: "Invalid status.",
        },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();
    const featuresCollection = db.collection("features");

    // Check if feature with same name already exists
    const existingFeature = await featuresCollection.findOne({
      feature: feature.trim(),
    });
    if (existingFeature) {
      return NextResponse.json(
        { error: "Feature with this name already exists" },
        { status: 400 }
      );
    }

    const newFeature = {
      feature: feature.trim(),
      type,
      initialPrice: parseInt(initialPrice),
      status: status || (type === "normal" ? "available" : "not_released"),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await featuresCollection.insertOne(newFeature);

    return NextResponse.json({
      success: true,
      feature: {
        id: result.insertedId.toString(),
        ...newFeature,
      },
    });
  } catch (error) {
    console.error("Error creating feature:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { id } = await request.json();

    if (!id) {
      return NextResponse.json(
        { error: "Feature ID is required" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();
    const featuresCollection = db.collection("features");

    const result = await featuresCollection.deleteOne({
      _id: new ObjectId(id),
    });

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Feature not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting feature:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const { id, owningTeam, bidPoints, status } = await request.json();

    if (!id) {
      return NextResponse.json(
        { error: "Feature ID is required" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();
    const featuresCollection = db.collection("features");
    const teamsCollection = db.collection("teams");

    // First, check if the feature exists
    const feature = await featuresCollection.findOne({
      _id: new ObjectId(id),
    });
    if (!feature) {
      return NextResponse.json({ error: "Feature not found" }, { status: 404 });
    }

    const updateData: {
      updatedAt: Date;
      status?: "bidding" | "owned" | "not_released";
      owningTeam?: ObjectId;
      biddedPrice?: number;
    } = {
      updatedAt: new Date(),
    };

    if (status) {
      const validStatuses = ["bidding", "owned", "not_released"];
      if (!validStatuses.includes(status)) {
        return NextResponse.json({ error: "Invalid status" }, { status: 400 });
      }
      // Check if status is valid for the feature type
      if (status === "bidding" || status === "owned") {
        if (feature.type !== "advanced") {
          return NextResponse.json(
            {
              error: `Status "${status}" is only allowed for advanced features`,
            },
            { status: 400 }
          );
        }
      }
      updateData.status = status;
    }

    if (owningTeam) {
      if (feature.type !== "advanced") {
        return NextResponse.json(
          { error: "Only advanced features can be assigned by admin" },
          { status: 400 }
        );
      }

      // Assign to team
      const team = await teamsCollection.findOne({
        _id: new ObjectId(owningTeam),
      });
      if (!team) {
        return NextResponse.json({ error: "Team not found" }, { status: 404 });
      }

      if (!bidPoints || bidPoints <= 0) {
        return NextResponse.json(
          { error: "Bid points are required and must be positive" },
          { status: 400 }
        );
      }

      // Check if team has enough points
      if (team.currentPoints < bidPoints) {
        return NextResponse.json(
          {
            error: `Team "${team.name}" has ${team.currentPoints} points, but ${bidPoints} are required.`,
          },
          { status: 400 }
        );
      }

      // Deduct points
      await teamsCollection.updateOne(
        { _id: new ObjectId(owningTeam) },
        {
          $inc: { currentPoints: -bidPoints, pointsEarned: bidPoints },
          $set: { updatedAt: new Date() },
        }
      );

      updateData.owningTeam = new ObjectId(owningTeam);
      updateData.status = "owned";
      updateData.biddedPrice = bidPoints;
    }

    const result = await featuresCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Feature not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating feature:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
