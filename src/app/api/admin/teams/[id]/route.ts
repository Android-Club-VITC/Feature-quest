import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import clientPromise from "@/src/lib/mongo";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id || !ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid team ID" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    const teamsCollection = db.collection("teams");
    const usersCollection = db.collection("user");
    const questionsCollection = db.collection("questions");
    const debugChallengesCollection = db.collection("debugchallenges");
    const featuresCollection = db.collection("features");
    const featurePurchasesCollection = db.collection("featurepurchases");

    // Check if team exists
    const team = await teamsCollection.findOne({ _id: new ObjectId(id) });
    if (!team) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }

    // Get all member IDs including team lead
    const memberIds = team.members.map((memberId: string | ObjectId) =>
      memberId instanceof ObjectId ? memberId : new ObjectId(memberId)
    );
    const teamLeadId = new ObjectId(team.teamleadId);
    const allUserIds = [...memberIds, teamLeadId];

    // 1. Update all users' teamId to null
    await usersCollection.updateMany(
      { _id: { $in: allUserIds } },
      { $set: { teamId: null } }
    );

    // 2. Remove team from questions' solvedBy arrays
    await questionsCollection.updateMany({ solvedBy: new ObjectId(id) }, {
      $pull: { solvedBy: new ObjectId(id) },
    } as any);

    // 3. Remove team from debugChallenges' solvedBy arrays
    await debugChallengesCollection.updateMany(
      { "solvedBy.team": new ObjectId(id) },
      { $pull: { solvedBy: { team: new ObjectId(id) } } } as any
    );

    // 4. Remove team from features' owningTeam (for advanced features)
    await featuresCollection.updateMany(
      { owningTeam: new ObjectId(id) },
      { $unset: { owningTeam: 1 } }
    );

    // 5. Remove team's feature purchases (for normal features)
    await featurePurchasesCollection.deleteMany({
      team: new ObjectId(id),
    });

    // 6. Delete the team
    await teamsCollection.deleteOne({ _id: new ObjectId(id) });

    return NextResponse.json({
      message: "Team deleted successfully and all references removed",
    });
  } catch (error) {
    console.error("Error deleting team:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
