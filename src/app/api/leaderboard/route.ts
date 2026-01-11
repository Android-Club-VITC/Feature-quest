import { NextResponse } from "next/server";
import clientPromise from "@/src/lib/mongo";

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db();
    const teamsCollection = db.collection("teams");

    // Fetch all verified teams sorted by total points
    const teams = await teamsCollection
      .find({ isVerified: true })
      .sort({ pointsEarned: -1 })
      .toArray();

    // Add rank to each team
    const rankedTeams = teams.map((team, index) => ({
      rank: index + 1,
      id: team._id.toString(),
      name: team.name,
      questionsSolved: team.solvedQuestions?.length || 0,
      riddlesSolved: team.solvedRiddles?.length || 0,
      debugSolved: team.solvedDebugChallenges?.length || 0,
      totalSolved:
        (team.solvedQuestions?.length || 0) +
        (team.solvedRiddles?.length || 0) +
        (team.solvedDebugChallenges?.length || 0),
      pointsEarned: team.pointsEarned || 0,
      currentPoints: team.currentPoints || 0,
    }));
    // console.log(rankedTeams);
    return NextResponse.json(rankedTeams);
  } catch (error) {
    console.error("Error fetching leaderboard:", error);
    // Return empty array instead of error object to maintain consistent API response
    return NextResponse.json([]);
  }
}
