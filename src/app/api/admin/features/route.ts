import { NextResponse } from "next/server";
import { auth } from "@/src/lib/auth";
import { headers } from "next/headers";
import clientPromise from "@/src/lib/mongo";
import { ObjectId } from "mongodb";

export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { error, success } = await auth.api.userHasPermission({
      body: {
        userId: session.user.id,
        permissions: {
          user: ["create"],
        },
      },
      headers: await headers(),
    });
    if (error || !success) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const client = await clientPromise;
    const db = client.db();
    const featuresCollection = db.collection("features");
    const teamsCollection = db.collection("teams");

    const features = await featuresCollection.find({}).toArray();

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
    console.error("Error fetching features:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { error, success } = await auth.api.userHasPermission({
      body: {
        userId: session.user.id,
        permissions: {
          user: ["create"],
        },
      },
      headers: await headers(),
    });
    if (error || !success) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { feature, initialPrice, status } = await request.json();

    if (!feature || !initialPrice) {
      return NextResponse.json(
        { error: "Feature name and initial price are required" },
        { status: 400 }
      );
    }

    const validStatuses = ["bidding", "owned", "not_released"];
    if (status && !validStatuses.includes(status)) {
      return NextResponse.json(
        {
          error: "Invalid status. Must be one of: bidding, owned, not_released",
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
      initialPrice: parseInt(initialPrice),
      status: status || "not_released",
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
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { error, success } = await auth.api.userHasPermission({
      body: {
        userId: session.user.id,
        permissions: {
          user: ["create"],
        },
      },
      headers: await headers(),
    });
    if (error || !success) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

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
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { error, success } = await auth.api.userHasPermission({
      body: {
        userId: session.user.id,
        permissions: {
          user: ["create"],
        },
      },
      headers: await headers(),
    });
    if (error || !success) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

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
      updateData.status = status;
    }

    if (owningTeam) {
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
          { error: "Team does not have enough points" },
          { status: 400 }
        );
      }

      // Deduct points
      await teamsCollection.updateOne(
        { _id: new ObjectId(owningTeam) },
        { $inc: { currentPoints: -bidPoints }, $set: { updatedAt: new Date() } }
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
