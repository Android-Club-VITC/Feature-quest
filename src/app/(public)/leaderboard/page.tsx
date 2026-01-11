"use client";

import { QueryProvider } from "@/src/components/QueryProvider";
import { fetchTeamsLeaderBoard } from "@/src/services/FetchLeaderBoard";
import { fetchUserTeam } from "@/src/services/FetchUserTeam";
import { useQuery } from "@tanstack/react-query";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import { Skeleton } from "@/src/components/ui/skeleton";

import { Trophy } from "lucide-react";
import { authClient } from "@/src/lib/auth-client";
import { PageLayout } from "@/src/components/layout/PageLayout";
import { TrophyIcon } from "@/src/components/ui/TrophyIcon";
import { LeaderboardRow } from "@/src/components/leaderboard/LeaderboardRow";

const LeaderBoardPage = () => {
  const { data: session } = authClient.useSession();
  const { data, isLoading, error } = useQuery({
    queryKey: ["leaderboard"],
    queryFn: fetchTeamsLeaderBoard,
  });

  const { data: userTeam } = useQuery({
    queryKey: ["user-team"],
    queryFn: fetchUserTeam,
    enabled: !!session?.user,
  });

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-6 w-6" />
              Team Leaderboard
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center space-x-4">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-4 w-16" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-6 w-6" />
              Team Leaderboard
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center text-destructive">
              Failed to load leaderboard. Please try again later.
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <PageLayout watermark="LEADERBOARD" sectionIndex="02">
      <div className="space-y-8">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between border-b-brutal pb-6 gap-4">
          <div className="flex items-center gap-4">
            <TrophyIcon size={48} />
            <div>
              <div className="system-label mb-2 text-secondary">
                LIVE STANDINGS
              </div>
              <h1 className="font-bold text-3xl md:text-4xl lg:text-5xl uppercase tracking-tight">
                Leaderboard
              </h1>
            </div>
          </div>
          <div className="font-mono text-sm text-muted-foreground bg-blue-200/70 px-3 py-2 border-brutal self-start md:self-auto">
            UPDATED: {new Date().toLocaleTimeString("en-US", { hour12: false })}
          </div>
        </div>

        {/* Leaderboard Table */}
        <div className="border-brutal overflow-x-auto">
          <div className="min-w-[600px]">
            {/* Header */}
            <div className="grid grid-cols-[60px_1fr_80px_60px_60px_60px_80px_80px] items-center bg-foreground text-background px-4 py-3">
              <span className="system-label text-tertiary">RANK</span>
              <span className="system-label text-background/70 pl-4">TEAM</span>
              <span className="system-label text-background/70 text-center">
                TOTAL
              </span>
              <span className="system-label text-primary text-center">CTF</span>
              <span className="system-label text-secondary text-center">
                RDL
              </span>
              <span className="system-label text-tertiary text-center">
                DBG
              </span>
              <span className="system-label text-accent text-center">CUR</span>
              <span className="system-label text-success text-center">TOT</span>
            </div>

            {/* Rows */}
            <div>
              {(data ?? []).length > 0 ? (
                (data ?? []).map((entry) => (
                  <LeaderboardRow
                    key={entry.rank}
                    rank={entry.rank}
                    teamName={entry.name}
                    totalSolved={entry.totalSolved}
                    questionsSolved={entry.questionsSolved}
                    riddlesSolved={entry.riddlesSolved}
                    debugSolved={entry.debugSolved}
                    currentPoints={entry.currentPoints}
                    totalPoints={entry.pointsEarned}
                    isCurrentUser={userTeam?.id === entry.id}
                  />
                ))
              ) : (
                <div className="p-12 text-center font-mono text-muted-foreground">
                  NO PARTICIPANTS YET
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Stats Footer */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-0 border-brutal">
          <div className="p-6 border-b md:border-b-0 md:border-r-brutal bg-surface-highlight">
            <div className="system-label mb-2">TOTAL PARTICIPANTS</div>
            <div className="font-mono text-4xl md:text-5xl font-bold">
              {data?.length}
            </div>
          </div>
          <div className="p-6">
            <div className="system-label mb-2">YOUR POSITION</div>
            <div className="font-mono text-4xl md:text-5xl font-bold text-primary">
              {data && userTeam
                ? (() => {
                    const idx = data.findIndex(
                      (entry) => entry.id === userTeam.id
                    );
                    return idx >= 0 ? `#${idx + 1}` : "N/A";
                  })()
                : "N/A"}
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export const WrappedLeaderBoardPage = () => {
  return (
    <QueryProvider>
      <LeaderBoardPage />
    </QueryProvider>
  );
};

export default WrappedLeaderBoardPage;
