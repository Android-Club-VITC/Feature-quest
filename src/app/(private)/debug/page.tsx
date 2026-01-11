"use client";

import { PageLayout } from "@/src/components/layout/PageLayout";
import { authClient } from "@/src/lib/auth-client";
import { fetchUserTeam } from "@/src/services/FetchUserTeam";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

interface DebugChallenge {
  id: string;
  title: string;
  language: string;
  description: string;
  debugCode: string;
  sampleInput: string;
  sampleOutput: string;
  points: number;
  solvedBy: { team: string; score: number }[];
}

const DebugPage = () => {
  const { data: session } = authClient.useSession();

  const { data: userTeam } = useQuery({
    queryKey: ["user-team"],
    queryFn: fetchUserTeam,
    enabled: !!session?.user,
  });

  const {
    data: debugChallenges = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["debug-challenges"],
    queryFn: async (): Promise<DebugChallenge[]> => {
      const response = await fetch("/api/debug-challenges");
      if (response.status === 404) {
        throw new Error("TEAM_NOT_VERIFIED");
      }
      if (!response.ok) throw new Error("Failed to fetch debug challenges");
      const data = await response.json();
      return data.debugChallenges ?? [];
    },
    enabled: !!userTeam && userTeam.isVerified,
  });

  return (
    <PageLayout watermark="DEBUG" sectionIndex="03">
      <div className="space-y-10">
        {/* HEADER SLAB */}
        <div className="data-slab">
          <div className="system-label mb-2">ACTIVE MODULE</div>
          <h1 className="text-4xl font-bold uppercase tracking-tight">
            DEBUG<span className="text-primary">CHALLENGES</span>
          </h1>

          {/* Challenge Type Navigation */}
          <div className="flex justify-center gap-4 mt-6">
            <Link
              href="/challenges"
              className="px-4 py-2 bg-primary text-black font-mono font-bold uppercase border-brutal hover:bg-primary/80 transition"
            >
              CTF Challenges
            </Link>
            <Link
              href="/debug"
              className="px-4 py-2 bg-secondary text-black font-mono font-bold uppercase border-brutal hover:bg-secondary/80 transition"
            >
              Debug Challenges
            </Link>
            <Link
              href="/riddles"
              className="px-4 py-2 bg-tertiary text-black font-mono font-bold uppercase border-brutal hover:bg-tertiary/80 transition"
            >
              Miscellaneous
            </Link>
          </div>
        </div>

        {/* COMPETITION STATUS */}
        <div className="border-brutal bg-background p-6">
          <div className="system-label mb-4">COMPETITION STATUS</div>
          <div className="grid grid-cols-4 gap-6">
            <div className="text-center">
              <div className="font-mono text-3xl font-bold text-primary">
                {debugChallenges.length}
              </div>
              <div className="system-label mt-2">TOTAL DEBUG CHALLENGES</div>
            </div>
            <div className="text-center">
              <div className="font-mono text-3xl font-bold text-success">
                {
                  debugChallenges.filter((challenge) =>
                    challenge.solvedBy.some((s) => s.team === userTeam?.id)
                  ).length
                }
              </div>
              <div className="system-label mt-2">SOLVED</div>
            </div>
            <div className="text-center">
              <div className="font-mono text-3xl font-bold text-accent">
                {userTeam?.currentPoints ?? 0}
              </div>
              <div className="system-label mt-2">CURRENT TOKENS</div>
            </div>
            <div className="text-center">
              <div className="font-mono text-3xl font-bold text-accent">
                {userTeam?.pointsEarned ?? 0}
              </div>
              <div className="system-label mt-2">TOTAL TOKENS</div>
            </div>
          </div>
        </div>

        {/* STATUS BAR */}
        <div className="border-brutal bg-[#ff6b35] text-black px-6 py-4 flex items-center justify-between">
          <h2 className="font-mono text-xl font-bold uppercase tracking-wide">
            Available DEBUG Challenges
          </h2>
        </div>

        {!userTeam?.isVerified && (
          <div className="border-x-brutal border-b-brutal">
            <div className="p-12 text-center font-mono text-lg">
              Please wait, your team is not verified.
            </div>
          </div>
        )}

        {userTeam?.isVerified && (
          <div className="border-x-brutal border-b-brutal">
            {isLoading && (
              <div className="p-12 text-center font-mono text-muted-foreground">
                LOADING MODULES...
              </div>
            )}

            {error?.message === "TEAM_NOT_VERIFIED" && (
              <div className="p-12 text-center font-mono text-lg">
                Please wait, your team is not verified.
              </div>
            )}

            {error && error.message !== "TEAM_NOT_VERIFIED" && (
              <div className="p-12 text-center font-mono text-red-500">
                SYSTEM ERROR — FAILED TO LOAD
              </div>
            )}

            {!isLoading && debugChallenges.length === 0 && (
              <div className="p-12 text-center font-mono text-muted-foreground">
                NO DEBUG TASKS AVAILABLE
              </div>
            )}

            {debugChallenges.map((challenge, i) => {
              const isSolved = challenge.solvedBy.some(
                (s) => s.team === userTeam?.id
              );
              return (
                <Link key={challenge.id} href={`/debug/${challenge.id}`}>
                  <div className="flex items-center justify-between px-6 py-5 border-b hover:bg-secondary/40 transition cursor-pointer">
                    <div className="flex items-center gap-5">
                      <span className="section-index w-8 bg-tertiary text-black text-center border-brutal">
                        {String(i + 1).padStart(2, "0")}
                      </span>

                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-mono font-semibold uppercase">
                            {challenge.title}
                          </p>
                          {isSolved && (
                            <span className="stamp bg-success text-black border-brutal text-xs">
                              SOLVED
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {challenge.language} • {challenge.points} TOKENS
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="token-block">
                        {challenge.solvedBy.length}
                      </span>
                      <span className="stamp bg-secondary text-black border-brutal">
                        SOLVED BY
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </PageLayout>
  );
};

export default DebugPage;
