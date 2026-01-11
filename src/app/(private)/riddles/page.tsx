"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { authClient } from "@/src/lib/auth-client";
import { fetchUserTeam } from "@/src/services/FetchUserTeam";
import { PageLayout } from "@/src/components/layout/PageLayout";
import { Input } from "@/src/components/ui/input";
import { Button } from "@/src/components/ui/button";
import { Badge } from "@/src/components/ui/badge";
import { Separator } from "@/src/components/ui/separator";
import { ChevronDown, ChevronUp } from "lucide-react";

interface Riddle {
  id: string;
  name: string;
  description: string;
  points: string[];
  resources: string;
  solved: boolean;
}

const RiddlesPage = () => {
  const { data: session } = authClient.useSession();
  const queryClient = useQueryClient();

  const { data: userTeam } = useQuery({
    queryKey: ["user-team"],
    queryFn: fetchUserTeam,
    enabled: !!session?.user,
  });

  const {
    data: riddles = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["riddles"],
    queryFn: async (): Promise<Riddle[]> => {
      const response = await fetch("/api/riddles");

      if (response.status === 400) {
        throw new Error("TEAM_NOT_VERIFIED");
      }

      if (!response.ok) {
        throw new Error("Failed to fetch riddles");
      }

      const data = await response.json();

      return Array.isArray(data?.riddles) ? data.riddles : [];
    },
    enabled: !!userTeam && userTeam.isVerified,
  });

  const submitMutation = useMutation({
    mutationFn: async ({
      riddleId,
      answer,
    }: {
      riddleId: string;
      answer: string;
    }) => {
      const res = await fetch("/api/riddles/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ riddleId, answer }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      return res.json();
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["riddles"] });
      queryClient.invalidateQueries({ queryKey: ["user-team"] });
      toast.success(`Correct! +${data.points} points awarded!`);
      // Close the accordion for the solved riddle
      setExpandedRiddles((prev) =>
        prev.filter((id) => id !== variables.riddleId)
      );
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [expandedRiddles, setExpandedRiddles] = useState<string[]>([]);

  const handleAnswerChange = (riddleId: string, answer: string) => {
    setAnswers((prev) => ({ ...prev, [riddleId]: answer }));
  };

  const handleSubmit = (riddle: Riddle) => {
    const answer = answers[riddle.id]?.trim();
    if (!answer) {
      toast.error("Please enter an answer");
      return;
    }
    submitMutation.mutate({ riddleId: riddle.id, answer });
  };

  const toggleExpanded = (riddleId: string) => {
    setExpandedRiddles((prev) =>
      prev.includes(riddleId)
        ? prev.filter((id) => id !== riddleId)
        : [...prev, riddleId]
    );
  };

  if (!userTeam?.isVerified) {
    return (
      <PageLayout watermark="RIDDLES" sectionIndex="02">
        <div className="flex items-center justify-center py-20">
          <div className="text-center font-mono text-lg">
            Please wait, your team is not verified.
          </div>
        </div>
      </PageLayout>
    );
  }

  if (isLoading) {
    return (
      <PageLayout watermark="RIDDLES" sectionIndex="02">
        <div className="flex items-center justify-center py-20">
          <div className="text-muted-foreground">Loading riddles...</div>
        </div>
      </PageLayout>
    );
  }

  if (error?.message === "TEAM_NOT_VERIFIED") {
    return (
      <PageLayout watermark="RIDDLES" sectionIndex="02">
        <div className="flex items-center justify-center py-20">
          <div className="text-center font-mono text-lg">
            Please wait, your team is not verified.
          </div>
        </div>
      </PageLayout>
    );
  }

  if (error) {
    return (
      <PageLayout watermark="RIDDLES" sectionIndex="02">
        <div className="flex items-center justify-center py-20">
          <div className="text-center font-mono text-red-500">
            SYSTEM ERROR — FAILED TO LOAD
          </div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout watermark="RIDDLES" sectionIndex="02">
      <div className="space-y-10">
        {/* ================= HEADER ================= */}
        <div className="data-slab relative overflow-hidden">
          <div className="absolute -right-6 -top-6 opacity-10">
            <div className="w-32 h-32 bg-primary border-brutal rotate-12"></div>
          </div>

          <div className="system-label mb-3">BRAIN TEASERS</div>

          <h1 className="text-4xl md:text-5xl font-bold uppercase tracking-tight mb-8">
            RIDDLE<span className="text-primary">QUEST</span>
          </h1>

          <div className="border-brutal bg-background p-6">
            <div className="system-label mb-4">RIDDLE STATUS</div>
            <div className="grid grid-cols-3 gap-6">
              <div className="text-center">
                <div className="font-mono text-3xl font-bold text-primary">
                  {riddles.length}
                </div>
                <div className="system-label mt-2">TOTAL RIDDLES</div>
              </div>
              <div className="text-center">
                <div className="font-mono text-3xl font-bold text-success">
                  {riddles.filter((r) => r.solved).length}
                </div>
                <div className="system-label mt-2">SOLVED</div>
              </div>
              <div className="text-center">
                <div className="font-mono text-3xl font-bold text-accent">
                  {userTeam?.currentPoints ?? 0}
                </div>
                <div className="system-label mt-2">CURRENT TOKENS</div>
              </div>
            </div>
          </div>
        </div>

        {/* ================= RIDDLES LIST ================= */}
        <div>
          <div className="border-brutal bg-foreground text-background px-6 py-4 flex items-center justify-between">
            <h2 className="font-mono text-lg font-bold uppercase">
              Available Riddles
            </h2>
            <Button
              className="border-brutal bg-amber-50 font-black text-black hover:bg-amber-100"
              onClick={() => (window.location.href = "/challenges")}
            >
              CTF Challenges
            </Button>
          </div>

          <div className="border-x-brutal border-b-brutal">
            {riddles.length > 0 ? (
              riddles.map((riddle, idx) => (
                <div
                  key={riddle.id}
                  className={`border-b last:border-b-0 ${
                    riddle.solved ? "bg-muted" : "bg-background"
                  }`}
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <span className="w-10 h-8 flex items-center justify-center bg-secondary text-secondary-foreground font-mono text-sm border-brutal">
                          {String(idx + 1).padStart(2, "0")}
                        </span>

                        <div>
                          <h3 className="font-mono text-xl font-bold uppercase">
                            {riddle.name}
                          </h3>
                          <div className="flex items-center gap-4 mt-2">
                            <span className="font-mono text-sm">50 POINTS</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        {riddle.solved ? (
                          <Badge className="border-brutal bg-success text-success-foreground">
                            SOLVED
                          </Badge>
                        ) : (
                          <Button
                            className="border-brutal"
                            onClick={() => toggleExpanded(riddle.id)}
                          >
                            {expandedRiddles.includes(riddle.id) ? (
                              <>
                                HIDE RIDDLE
                                <ChevronUp className="ml-2 h-4 w-4" />
                              </>
                            ) : (
                              <>
                                VIEW RIDDLE
                                <ChevronDown className="ml-2 h-4 w-4" />
                              </>
                            )}
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>

                  {expandedRiddles.includes(riddle.id) && (
                    <div className="p-6 border-brutal bg-muted">
                      <div className="flex items-center gap-4 mb-6">
                        <span className="font-mono font-bold">50 POINTS</span>
                      </div>

                      <div className="space-y-6">
                        <div>
                          <div className="system-label mb-2">DESCRIPTION</div>
                          <p className="text-sm leading-relaxed">
                            {riddle.description}
                          </p>
                        </div>

                        {riddle.points && riddle.points.length > 0 && (
                          <div>
                            <div className="system-label mb-2">HINTS</div>
                            <div className="space-y-2">
                              {riddle.points.map((hint, i) => (
                                <div
                                  key={i}
                                  className="p-3 border-brutal bg-background"
                                >
                                  <p className="text-sm">{hint}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {riddle.resources && (
                          <div>
                            <div className="system-label mb-2">RESOURCES</div>
                            <p className="text-sm leading-relaxed">
                              {riddle.resources}
                            </p>
                          </div>
                        )}

                        <Separator />

                        <div>
                          <div className="system-label mb-3">SUBMIT ANSWER</div>
                          <div className="flex gap-4">
                            <Input
                              placeholder="Enter your answer..."
                              value={answers[riddle.id] || ""}
                              onChange={(e) =>
                                handleAnswerChange(riddle.id, e.target.value)
                              }
                              className="border-brutal flex-1"
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  handleSubmit(riddle);
                                }
                              }}
                            />
                            <Button
                              onClick={() => handleSubmit(riddle)}
                              disabled={
                                submitMutation.isPending ||
                                !answers[riddle.id]?.trim()
                              }
                              className="border-brutal"
                            >
                              {submitMutation.isPending
                                ? "SUBMITTING..."
                                : "SUBMIT"}
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-muted-foreground">
                No riddles available at this time.
              </div>
            )}
          </div>
        </div>

        {/* ================= STATS SUMMARY ================= */}
        <div className="grid grid-cols-4 border-brutal">
          <div className="p-6 text-center border-r-brutal bg-muted">
            <div className="font-mono text-4xl font-bold">{riddles.length}</div>
            <div className="system-label mt-2">TOTAL</div>
          </div>

          <div className="p-6 text-center border-r-brutal">
            <div className="font-mono text-4xl font-bold text-success">
              {riddles.filter((r) => r.solved).length}
            </div>
            <div className="system-label mt-2">SOLVED</div>
          </div>

          <div className="p-6 text-center border-r-brutal">
            <div className="font-mono text-4xl font-bold text-primary">
              {riddles.filter((r) => !r.solved).length}
            </div>
            <div className="system-label mt-2">REMAINING</div>
          </div>

          <div className="p-6 text-center">
            <div className="font-mono text-4xl font-bold text-accent">
              {userTeam?.pointsEarned ?? 0}
            </div>
            <div className="system-label mt-2">TOTAL EARNED</div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default RiddlesPage;
