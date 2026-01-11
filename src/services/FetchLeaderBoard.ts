import api from "./axios";

export interface TeamLeaderboardItem {
  rank: number;
  id: string;
  name: string;
  questionsSolved: number;
  riddlesSolved: number;
  debugSolved: number;
  totalSolved: number;
  pointsEarned: number;
  currentPoints: number;
}

export const fetchTeamsLeaderBoard = async (): Promise<
  TeamLeaderboardItem[]
> => {
  try {
    const response = await api.get("/api/leaderboard");
    return response.data;
  } catch (error) {
    console.error("Error fetching leaderboard:", error);
    throw error;
  }
};
