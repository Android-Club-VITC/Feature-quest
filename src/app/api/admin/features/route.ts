import { NextResponse } from "next/server";
import { auth } from "@/src/lib/auth";
import { headers } from "next/headers";
import clientPromise from "@/src/lib/mongo";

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

    const features = await featuresCollection.find({}).toArray();

    const featuresWithDetails = features.map((feature) => ({
      id: feature._id.toString(),
      feature: feature.feature,
      owningTeam: feature.owningTeam ? feature.owningTeam.toString() : null,
      pointsRequired: feature.pointsRequired,
      status: feature.status,
      createdAt: feature.createdAt,
      updatedAt: feature.updatedAt,
    }));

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

    const { feature, pointsRequired, status } = await request.json();

    if (!feature || !pointsRequired) {
      return NextResponse.json(
        { error: "Feature name and points required are required" },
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
      pointsRequired: parseInt(pointsRequired),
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
