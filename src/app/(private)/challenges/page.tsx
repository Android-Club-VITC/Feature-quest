"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { authClient } from "@/src/lib/auth-client";
import { fetchUserTeam } from "@/src/services/FetchUserTeam";
import { PageLayout } from "@/src/components/layout/PageLayout";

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

  const { data: questions = [], isLoading } = useQuery({
    queryKey: ["questions"],
    queryFn: async (): Promise<Question[]> => {
      const response = await fetch("/api/questions");

      if (!response.ok) {
        throw new Error("Failed to fetch questions");
      }

      const data = await response.json();

      return Array.isArray(data?.questions) ? data.questions : [];
    },
    enabled: !!userTeam,
  });


  const submitMutation = useMutation({
    mutationFn: async ({ questionId, answer }: any) => {
      const res = await fetch("/api/questions/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId, answer }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast.success("Correct answer!");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const [answers, setAnswers] = useState<Record<string, string>>({});

  return (
    <PageLayout watermark="CHALLENGES" sectionIndex="01">

      {/* HEADER SLAB */}
      <div className="data-slab mb-10">
        <div className="system-label mb-2">CURRENT EVENT</div>
        <h1 className="text-4xl font-bold uppercase tracking-tight">
          FEATURE<span className="text-primary">QUEST</span>
        </h1>
      </div>

      {/* CHALLENGES */}
      <div className="space-y-0 border-brutal">

        <div className="flex justify-between bg-foreground text-background px-6 py-3">
          <span className="font-mono uppercase text-sm">Challenges</span>
          <span className="font-mono uppercase text-sm">Tokens</span>
        </div>

        {questions?.map((q, i) => (
          <div
            key={q.id}
            className={`flex items-center justify-between px-6 py-4 border-t ${q.solved ? "bg-secondary/40" : "bg-background"
              }`}
          >
            <div className="flex items-center gap-4">
              <span className="section-index w-8 bg-tertiary text-background text-center">
                {String(i + 1).padStart(2, "0")}
              </span>

              <div>
                <p className="font-mono font-semibold">{q.title}</p>
                <span className="text-xs text-muted-foreground">
                  {q.category}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <span className="token-block">{q.points}</span>

              {q.solved ? (
                <span className="stamp bg-success text-success-foreground">
                  SOLVED
                </span>
              ) : (
                <button
                  className="btn-secondary"
                  onClick={() =>
                    submitMutation.mutate({
                      questionId: q.id,
                      answer: answers[q.id],
                    })
                  }
                >
                  SUBMIT
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* FOOTER SCOREBOARD */}
      <div className="grid grid-cols-3 border-brutal mt-10">

        <div className="p-6 text-center bg-secondary/40 border-r-brutal">
          <div className="font-mono text-3xl font-bold">
            {questions?.length ?? 0}
          </div>
          <div className="system-label mt-2">TOTAL CHALLENGES</div>
        </div>

        <div className="p-6 text-center border-r-brutal">
          <div className="font-mono text-3xl font-bold text-primary">
            {userTeam?.currentPoints ?? 0}
          </div>
          <div className="system-label mt-2">TOKENS AVAILABLE</div>
        </div>

        <div className="p-6 text-center bg-surface-highlight">
          <div className="font-mono text-3xl font-bold text-success">
            {questions?.filter((q) => q.solved).length ?? 0}
          </div>
          <div className="system-label mt-2">COMPLETED</div>
        </div>

      </div>
    </PageLayout>
  );
};

export default ChallengesPage;
