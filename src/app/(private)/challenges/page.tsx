"use client";

import React, { useState } from "react";
import Link from "next/link";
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

interface Question {
  id: string;
  title: string;
  description: string;
  objective?: string;
  notes?: string;
  hints: string[];
  points: number;
  category: string;
  resources: string[];
  solved: boolean;
}

const ChallengesPage = () => {
  const { data: session } = authClient.useSession();
  const queryClient = useQueryClient();

  const { data: userTeam } = useQuery({
    queryKey: ["user-team"],
    queryFn: fetchUserTeam,
    enabled: !!session?.user,
  });

  const {
    data: questions = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["questions"],
    queryFn: async (): Promise<Question[]> => {
      const response = await fetch("/api/questions");

      if (response.status === 400) {
        throw new Error("TEAM_NOT_VERIFIED");
      }

      if (!response.ok) {
        throw new Error("Failed to fetch questions");
      }

      const data = await response.json();

      return Array.isArray(data?.questions) ? data.questions : [];
    },
    enabled: !!userTeam && userTeam.isVerified,
  });

  const submitMutation = useMutation({
    mutationFn: async ({
      questionId,
      answer,
    }: {
      questionId: string;
      answer: string;
    }) => {
      const res = await fetch("/api/questions/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId, answer }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      return res.json();
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["questions"] });
      queryClient.invalidateQueries({ queryKey: ["user-team"] });
      toast.success(`Correct! +${data.points} tokens awarded!`);
      // Close the accordion for the solved question
      setExpandedQuestions((prev) =>
        prev.filter((id) => id !== variables.questionId)
      );
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [expandedQuestions, setExpandedQuestions] = useState<string[]>([]);

  const handleAnswerChange = (questionId: string, answer: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };

  const handleSubmit = (question: Question) => {
    const answer = answers[question.id]?.trim();
    if (!answer) {
      toast.error("Please enter an answer");
      return;
    }
    submitMutation.mutate({ questionId: question.id, answer });
  };

  const toggleExpanded = (questionId: string) => {
    setExpandedQuestions((prev) =>
      prev.includes(questionId)
        ? prev.filter((id) => id !== questionId)
        : [...prev, questionId]
    );
  };

  if (!userTeam?.isVerified) {
    return (
      <PageLayout watermark="CHALLENGES" sectionIndex="01">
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
      <PageLayout watermark="CHALLENGES" sectionIndex="01">
        <div className="flex items-center justify-center py-20">
          <div className="text-muted-foreground">Loading challenges...</div>
        </div>
      </PageLayout>
    );
  }

  if (error?.message === "TEAM_NOT_VERIFIED") {
    return (
      <PageLayout watermark="CHALLENGES" sectionIndex="01">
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
      <PageLayout watermark="CHALLENGES" sectionIndex="01">
        <div className="flex items-center justify-center py-20">
          <div className="text-center font-mono text-red-500">
            SYSTEM ERROR — FAILED TO LOAD
          </div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout watermark="CHALLENGES" sectionIndex="01">
      <div className="space-y-10">
        {/* ================= HEADER ================= */}
        <div className="data-slab relative overflow-hidden">
          <div className="absolute -right-6 -top-6 opacity-10">
            <div className="w-32 h-32 bg-primary border-brutal rotate-12"></div>
          </div>

          <div className="system-label mb-3">ACTIVE COMPETITION</div>

          <h1 className="text-4xl md:text-5xl font-bold uppercase tracking-tight mb-8">
            FEATURE<span className="text-primary">QUEST</span>
          </h1>

          {/* Challenge Type Navigation */}
          <div className="flex justify-center gap-4 mb-8">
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

          <div className="border-brutal bg-background p-6">
            <div className="system-label mb-4">COMPETITION STATUS</div>
            <div className="grid grid-cols-4 gap-6">
              <div className="text-center">
                <div className="font-mono text-3xl font-bold text-primary">
                  {questions.length}
                </div>
                <div className="system-label mt-2">TOTAL CHALLENGES</div>
              </div>
              <div className="text-center">
                <div className="font-mono text-3xl font-bold text-success">
                  {questions.filter((q) => q.solved).length}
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
        </div>

        {/* ================= CHALLENGES LIST ================= */}
        <div>
          <div className="border-brutal bg-foreground text-background px-6 py-4 flex items-center justify-between">
            <h2 className="font-mono text-lg font-bold uppercase">
              Available Challenges
            </h2>
            <div className="flex gap-2"></div>
          </div>

          <div className="border-x-brutal border-b-brutal">
            {questions.length > 0 ? (
              questions.map((question, idx) => (
                <div
                  key={question.id}
                  className={`border-b last:border-b-0 ${
                    question.solved ? "bg-muted" : "bg-background"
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
                            {question.title}
                          </h3>
                          <div className="flex items-center gap-4 mt-2">
                            <span className="font-mono text-sm">
                              {question.points} TOKENS
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        {question.solved ? (
                          <Badge className="border-brutal bg-success text-success-foreground">
                            SOLVED
                          </Badge>
                        ) : (
                          <Button
                            className="border-brutal"
                            onClick={() => toggleExpanded(question.id)}
                          >
                            {expandedQuestions.includes(question.id) ? (
                              <>
                                HIDE CHALLENGE
                                <ChevronUp className="ml-2 h-4 w-4" />
                              </>
                            ) : (
                              <>
                                VIEW CHALLENGE
                                <ChevronDown className="ml-2 h-4 w-4" />
                              </>
                            )}
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>

                  {expandedQuestions.includes(question.id) && (
                    <div className="p-6 border-brutal bg-muted">
                      <div className="flex items-center gap-4 mb-6">
                        <span className="font-mono font-bold">
                          {question.points} TOKENS
                        </span>
                      </div>

                      <div className="space-y-6">
                        <div>
                          <div className="system-label mb-2">DESCRIPTION</div>
                          <p className="text-sm leading-relaxed">
                            {question.description}
                          </p>
                        </div>

                        {question.objective && (
                          <div>
                            <div className="system-label mb-2">OBJECTIVE</div>
                            <p className="text-sm leading-relaxed">
                              {question.objective}
                            </p>
                          </div>
                        )}

                        {question.notes && (
                          <div>
                            <div className="system-label mb-2">NOTES</div>
                            <p className="text-sm leading-relaxed">
                              {question.notes}
                            </p>
                          </div>
                        )}

                        {question.resources &&
                          question.resources.length > 0 && (
                            <div>
                              <div className="system-label mb-2">RESOURCES</div>
                              <ul className="text-sm space-y-1">
                                {question.resources.map((resource, i) => (
                                  <li
                                    key={i}
                                    className="flex items-center gap-3 py-2"
                                  >
                                    <span className="w-2 h-2 bg-primary rounded-full flex-shrink-0"></span>
                                    <a
                                      href={resource}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-primary hover:underline flex-1 truncate"
                                    >
                                      {resource}
                                    </a>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="border-brutal flex-shrink-0"
                                      onClick={() => {
                                        const link =
                                          document.createElement("a");
                                        link.href = resource;
                                        link.download =
                                          resource.split("/").pop() ||
                                          "download";
                                        link.target = "_blank";
                                        document.body.appendChild(link);
                                        link.click();
                                        document.body.removeChild(link);
                                      }}
                                    >
                                      DOWNLOAD
                                    </Button>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                        <Separator />

                        <div>
                          <div className="system-label mb-3">SUBMIT ANSWER</div>
                          <div className="flex gap-4">
                            <Input
                              placeholder="Enter your answer..."
                              value={answers[question.id] || ""}
                              onChange={(e) =>
                                handleAnswerChange(question.id, e.target.value)
                              }
                              className="border-brutal flex-1"
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  handleSubmit(question);
                                }
                              }}
                            />
                            <Button
                              onClick={() => handleSubmit(question)}
                              disabled={
                                submitMutation.isPending ||
                                !answers[question.id]?.trim()
                              }
                              className="border-brutal"
                            >
                              {submitMutation.isPending
                                ? "SUBMITTING..."
                                : "SUBMIT"}
                            </Button>
                          </div>
                        </div>

                        {question.hints && question.hints.length > 0 && (
                          <div>
                            <Separator />
                            <div>
                              <div className="system-label mb-3">HINTS</div>
                              <div className="space-y-2">
                                {question.hints.map((hint, i) => (
                                  <div
                                    key={i}
                                    className="p-3 border-brutal bg-muted"
                                  >
                                    <p className="text-sm">{hint}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-muted-foreground">
                No challenges available at this time.
              </div>
            )}
          </div>
        </div>

        {/* ================= STATS SUMMARY ================= */}
        {/* <div className="grid grid-cols-4 border-brutal">
          <div className="p-6 text-center border-r-brutal bg-muted">
            <div className="font-mono text-4xl font-bold">
              {questions.length}
            </div>
            <div className="system-label mt-2">TOTAL</div>
          </div>

          <div className="p-6 text-center border-r-brutal">
            <div className="font-mono text-4xl font-bold text-success">
              {questions.filter((q) => q.solved).length}
            </div>
            <div className="system-label mt-2">SOLVED</div>
          </div>

          <div className="p-6 text-center border-r-brutal">
            <div className="font-mono text-4xl font-bold text-primary">
              {questions.filter((q) => !q.solved).length}
            </div>
            <div className="system-label mt-2">REMAINING</div>
          </div>

          <div className="p-6 text-center">
            <div className="font-mono text-4xl font-bold text-accent">
              {userTeam?.pointsEarned ?? 0}
            </div>
            <div className="system-label mt-2">TOTAL EARNED</div>
          </div>
        </div> */}
      </div>
    </PageLayout>
  );
};

export default ChallengesPage;
