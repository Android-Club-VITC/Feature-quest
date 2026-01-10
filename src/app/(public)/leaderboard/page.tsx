"use client";

import { QueryProvider } from "@/src/components/QueryProvider";
import {
  fetchTeamsLeaderBoard,
  TeamLeaderboardItem,
} from "@/src/services/FetchLeaderBoard";
import { fetchUserTeam } from "@/src/services/FetchUserTeam";
import { useQuery } from "@tanstack/react-query";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/components/ui/table";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import { Skeleton } from "@/src/components/ui/skeleton";
import { Badge } from "@/src/components/ui/badge";
import { Trophy, Medal, Award } from "lucide-react";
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

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-5 w-5 text-chart-1" />;
      case 2:
        return <Medal className="h-5 w-5 text-chart-2" />;
      case 3:
        return <Award className="h-5 w-5 text-chart-3" />;
      default:
        return <span className="font-bold text-lg">{rank}</span>;
    }
  };

  const getRankBadgeVariant = (rank: number) => {
    if (rank === 1) return "default";
    if (rank === 2) return "secondary";
    if (rank === 3) return "outline";
    return "outline";
  };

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
    //   <div className="container mx-auto px-4 py-8">
    //     <Card>
    //       <CardHeader>
    //         <CardTitle className="flex items-center gap-2">
    //           <Trophy className="h-6 w-6" />
    //           Team Leaderboard
    //         </CardTitle>
    //         <p className="text-sm text-muted-foreground">
    //           Top performing teams ranked by total points
    //         </p>
    //       </CardHeader>
    //       <CardContent>
    //         {data && data.length > 0 ? (
    //           <Table>
    //             <TableHeader>
    //               <TableRow>
    //                 <TableHead className="w-16">Rank</TableHead>
    //                 <TableHead>Team Name</TableHead>
    //                 <TableHead className="text-right">Current Points</TableHead>
    //                 <TableHead className="text-right">Total Points</TableHead>
    //               </TableRow>
    //             </TableHeader>
    //             <TableBody>
    //               {data.map((team: TeamLeaderboardItem) => {
    //                 const isUserTeam = userTeam && team.id === userTeam.id;
    //                 return (
    //                   <TableRow
    //                     key={team.id}
    //                     className={isUserTeam ? "bg-accent/20" : ""}
    //                   >
    //                     <TableCell>
    //                       <div className="flex items-center gap-2">
    //                         {getRankIcon(team.rank)}
    //                         <Badge variant={getRankBadgeVariant(team.rank)}>
    //                           #{team.rank}
    //                         </Badge>
    //                       </div>
    //                     </TableCell>
    //                     <TableCell className="font-medium">
    //                       <div className="flex items-center gap-2">
    //                         {team.name}
    //                         {isUserTeam && (
    //                           <Badge
    //                             variant="default"
    //                             className="bg-primary text-primary-foreground"
    //                           >
    //                             YOU
    //                           </Badge>
    //                         )}
    //                       </div>
    //                     </TableCell>
    //                     <TableCell className="text-right">
    //                       <Badge variant="secondary" className="font-mono">
    //                         {team.currentPoints.toLocaleString()}
    //                       </Badge>
    //                     </TableCell>
    //                     <TableCell className="text-right">
    //                       <Badge variant="outline" className="font-mono">
    //                         {team.pointsEarned.toLocaleString()}
    //                       </Badge>
    //                     </TableCell>
    //                   </TableRow>
    //                 );
    //               })}
    //             </TableBody>
    //           </Table>
    //         ) : (
    //           <div className="text-center py-8 text-muted-foreground">
    //             No teams found in the leaderboard.
    //           </div>
    //         )}
    //       </CardContent>
    //     </Card>
    //   </div>
    <PageLayout watermark="LEADERBOARD" sectionIndex="02">
      <div className="space-y-8">
        {/* Page Header */}
        <div className="flex items-end justify-between border-b-brutal pb-6">
          <div className="flex items-center gap-4">
            <TrophyIcon size={48} />
            <div>
              <div className="system-label mb-2 text-secondary">
                LIVE STANDINGS
              </div>
              <h1 className="font-display text-4xl md:text-5xl font-bold uppercase tracking-tight">
                Leaderboard
              </h1>
            </div>
          </div>
          <div className="font-mono text-sm text-muted-foreground bg-surface-sunken px-3 py-2 border-brutal">
            UPDATED: {new Date().toLocaleTimeString("en-US", { hour12: false })}
          </div>
        </div>

        {/* Leaderboard Table */}
        <div className="border-brutal">
          {/* Header */}
          <div className="grid grid-cols-[80px_1fr_120px_120px_80px] items-center bg-foreground text-background px-4 py-3">
            <span className="system-label text-tertiary">RANK</span>
            <span className="system-label text-background/70 pl-4">TEAM</span>
            <span className="system-label text-secondary text-center">
              TOKENS
            </span>
            <span className="system-label text-background/70 text-center">
              SOLVED
            </span>
            <span className="system-label text-background/70 text-right">
              Δ
            </span>
          </div>

          {/* Rows */}
          <div>
            {(data ?? []).length > 0 ? (
              (data ?? []).map((entry) => (
                <LeaderboardRow
                  key={entry.rank}
                  rank={entry.rank}
                  teamName={entry.name}
                  tokens={entry.currentPoints}
                  challengesSolved={entry?.questionsSolved}
                  rankChange={entry.rank}
                  isCurrentUser={false}
                />
              ))
            ) : (
              <div className="p-12 text-center font-mono text-muted-foreground">
                NO PARTICIPANTS YET
              </div>
            )}
          </div>
        </div>

        {/* Stats Footer */}
        <div className="grid grid-cols-2 gap-0 border-brutal">
          <div className="p-6 border-r-brutal bg-surface-highlight">
            <div className="system-label mb-2">TOTAL PARTICIPANTS</div>
            <div className="font-mono text-5xl font-bold">{data?.length}</div>
          </div>
          <div className="p-6">
            <div className="system-label mb-2">YOUR POSITION</div>
            <div className="font-mono text-5xl font-bold text-primary">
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
