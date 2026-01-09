"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import { Badge } from "@/src/components/ui/badge";
import { Skeleton } from "@/src/components/ui/skeleton";
import { toast } from "sonner";
import { authClient } from "@/src/lib/auth-client";
import { fetchUserTeam } from "@/src/services/FetchUserTeam";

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
  const { data: userTeam } = useQuery({
    queryKey: ["user-team"],
    queryFn: fetchUserTeam,
    enabled: !!session?.user,
  });

  const { data: questions, isLoading } = useQuery({
    queryKey: ["questions"],
    queryFn: async (): Promise<Question[]> => {
      const response = await fetch("/api/questions");
      if (!response.ok) throw new Error("Failed to fetch questions");
      const data = await response.json();
      return data.questions;
    },
    enabled: !!userTeam,
  });

  const queryClient = useQueryClient();

  const submitMutation = useMutation({
    mutationFn: async ({
      questionId,
      answer,
    }: {
      questionId: string;
      answer: string;
    }) => {
      const response = await fetch("/api/questions/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId, answer }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error);
      }
      return response.json();
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["questions"] });
      queryClient.invalidateQueries({ queryKey: ["user-team"] });
      queryClient.invalidateQueries({ queryKey: ["leaderboard"] });
      toast.success("Correct answer! Points awarded.");
      // Clear the answer input for the solved question
      setAnswers((prev) => {
        const updated = { ...prev };
        delete updated[variables.questionId];
        return updated;
      });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const [answers, setAnswers] = useState<Record<string, string>>({});

  const handleSubmit = (questionId: string) => {
    const answer = answers[questionId]?.trim();
    if (!answer) {
      toast.error("Please enter an answer");
      return;
    }
    submitMutation.mutate({ questionId, answer });
  };

  if (!session?.user) {
    return (
      <div className="container mx-auto py-8">
        <Card>
          <CardHeader>
            <CardTitle>Access Denied</CardTitle>
            <CardDescription>
              Please sign in to view challenges.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (!userTeam) {
    return (
      <div className="container mx-auto py-8">
        <Card>
          <CardHeader>
            <CardTitle>No Team</CardTitle>
            <CardDescription>
              You must be part of a verified team to access challenges.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">CTF Challenges</h1>
        <p className="text-muted-foreground">
          Solve challenges to earn points for your team!
        </p>
      </div>

      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {questions?.map((question) => (
            <Card
              key={question.id}
              className={question.solved ? "border-chart-4" : ""}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{question.title}</CardTitle>
                  <Badge variant={question.solved ? "default" : "secondary"}>
                    {question.solved ? "Solved" : "Unsolved"}
                  </Badge>
                </div>
                <CardDescription>
                  <Badge variant="outline">{question.category}</Badge>
                  <span className="ml-2">{question.points} points</span>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm">{question.description}</p>
                {question.objective && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Objective
                    </p>
                    <p className="text-sm">{question.objective}</p>
                  </div>
                )}
                {question.notes && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Notes
                    </p>
                    <p className="text-sm">{question.notes}</p>
                  </div>
                )}
                {question.resources && question.resources.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Resources
                    </p>
                    <div className="space-y-1">
                      {question.resources.map((resource, index) => (
                        <a
                          key={index}
                          href={resource}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 hover:text-blue-800 underline block break-all"
                          title={resource}
                        >
                          {resource.length > 50
                            ? `${resource.substring(0, 47)}...`
                            : resource}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
                {question.hints && question.hints.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Hints
                    </p>
                    <div className="space-y-1">
                      {question.hints.map((hint, index) => (
                        <p key={index} className="text-sm">
                          {index + 1}. {hint}
                        </p>
                      ))}
                    </div>
                  </div>
                )}
                {question.solved ? (
                  <div className="bg-chart-4/10 dark:bg-chart-4/20 border border-chart-4/20 dark:border-chart-4/30 rounded-lg p-4 text-center">
                    <p className="text-chart-4 font-semibold">
                      ✓ Already Solved
                    </p>
                    <p className="text-sm text-chart-4/80 dark:text-chart-4/70 mt-1">
                      Your team has earned {question.points} points from this
                      challenge
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Label htmlFor={`answer-${question.id}`}>Your Answer</Label>
                    <Input
                      id={`answer-${question.id}`}
                      value={answers[question.id] || ""}
                      onChange={(e) =>
                        setAnswers((prev) => ({
                          ...prev,
                          [question.id]: e.target.value,
                        }))
                      }
                      placeholder="Enter your flag..."
                    />
                    <Button
                      onClick={() => handleSubmit(question.id)}
                      disabled={submitMutation.isPending}
                      className="w-full"
                    >
                      {submitMutation.isPending
                        ? "Submitting..."
                        : "Submit Answer"}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default ChallengesPage;
