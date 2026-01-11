import { NextResponse } from "next/server";
import clientPromise from "@/src/lib/mongo";
import { getSession } from "@/src/lib/auth-server";
import { ObjectId } from "mongodb";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const client = await clientPromise;
    const db = client.db();
    const featuresCollection = db.collection("features");
    const featurePurchasesCollection = db.collection("featurepurchases");
    const teamsCollection = db.collection("teams");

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

    // Fetch advanced features owned by this team
    const ownedFeatures = await featuresCollection
      .find({ owningTeam: team._id })
      .sort({ createdAt: -1 })
      .toArray();

    // Fetch normal features purchased by this team
    const purchasedFeatureIds = await featurePurchasesCollection
      .find({ team: team._id })
      .toArray();

    const purchasedFeatureObjectIds = purchasedFeatureIds.map(
      (purchase) => new ObjectId(purchase.feature)
    );

    const purchasedFeatures = await featuresCollection
      .find({ _id: { $in: purchasedFeatureObjectIds } })
      .sort({ createdAt: -1 })
      .toArray();

    // Combine both owned and purchased features
    const allFeatures = [...ownedFeatures, ...purchasedFeatures];

    const featuresWithDetails = allFeatures.map((feature) => ({
      id: feature._id.toString(),
      feature: feature.feature,
      type: feature.type,
      initialPrice: feature.initialPrice,
      biddedPrice: feature.biddedPrice,
      status: feature.status,
      createdAt: feature.createdAt,
      updatedAt: feature.updatedAt,
    }));

    return NextResponse.json({ features: featuresWithDetails });
  } catch (error) {
    console.error("Error fetching team features:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
