"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import { Skeleton } from "@/src/components/ui/skeleton";

import QuestionTable from "./components/QuestionTable";
import TeamTable from "./components/TeamTable";
import CreateEditQuestionDialog from "./components/CreateEditQuestionDialog";
import QuestionDetailsDialog from "./components/QuestionDetailsDialog";
import TeamDetailsDialog from "./components/TeamDetailsDialog";

interface Question {
  id: string;
  title: string;
  description: string;
  objective?: string;
  notes?: string;
  hints?: string[];
  points: number;
  category: string;
  flag: string;
  resources: string[];
  solvedBy: string[]; // team ids
}

interface Team {
  id: string;
  name: string;
  solvedQuestions: string[];
  pointsEarned: number;
  currentPoints: number;
  isVerified?: boolean;
}

const AdminQuestionsPage = () => {
  const { data: questions, isLoading: questionsLoading } = useQuery({
    queryKey: ["admin-questions"],
    queryFn: async (): Promise<Question[]> => {
      const response = await fetch("/api/admin/questions");
      if (!response.ok) throw new Error("Failed to fetch questions");
      const data = await response.json();
      return data.questions;
    },
  });

  const { data: teams, isLoading: teamsLoading } = useQuery({
    queryKey: ["admin-teams"],
    queryFn: async (): Promise<Team[]> => {
      const response = await fetch("/api/admin/teams");
      if (!response.ok) throw new Error("Failed to fetch teams");
      const data = await response.json();
      return data.teams;
    },
  });

  const queryClient = useQueryClient();

  const isLoading = questionsLoading || teamsLoading;

  // Create a map of team IDs to team names for display
  const teamMap = new Map(
    Array.isArray(teams) ? teams.map((team) => [team.id, team.name]) : []
  );

  // Create question form state
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [newQuestion, setNewQuestion] = useState({
    title: "",
    description: "",
    objective: "",
    notes: "",
    hints: "",
    points: "",
    category: "",
    flag: "",
    resources: "",
  });

  // Dialog states
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(
    null
  );
  const [selectedTeamForQuestions, setSelectedTeamForQuestions] =
    useState<Team | null>(null);

  const createQuestionMutation = useMutation({
    mutationFn: async (questionData: typeof newQuestion) => {
      const resourcesArray = questionData.resources
        ? questionData.resources
            .split("\n")
            .map((r) => r.trim())
            .filter((r) => r)
        : [];
      const hintsArray = questionData.hints
        ? questionData.hints
            .split("\n")
            .map((h) => h.trim())
            .filter((h) => h)
        : [];

      const response = await fetch("/api/admin/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...questionData,
          resources: resourcesArray,
          hints: hintsArray,
        }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error);
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-questions"] });
      setIsCreateDialogOpen(false);
      setNewQuestion({
        title: "",
        description: "",
        objective: "",
        notes: "",
        hints: "",
        points: "",
        category: "",
        flag: "",
        resources: "",
      });
      toast.success("Question created successfully!");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const updateQuestionMutation = useMutation({
    mutationFn: async (questionData: typeof newQuestion & { id: string }) => {
      const resourcesArray = questionData.resources
        ? questionData.resources
            .split("\n")
            .map((r) => r.trim())
            .filter((r) => r)
        : [];
      const hintsArray = questionData.hints
        ? questionData.hints
            .split("\n")
            .map((h) => h.trim())
            .filter((h) => h)
        : [];

      const response = await fetch("/api/admin/questions", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...questionData,
          resources: resourcesArray,
          hints: hintsArray,
        }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error);
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-questions"] });
      setIsCreateDialogOpen(false);
      setIsEditMode(false);
      setEditingQuestion(null);
      setNewQuestion({
        title: "",
        description: "",
        objective: "",
        notes: "",
        hints: "",
        points: "",
        category: "",
        flag: "",
        resources: "",
      });
      toast.success("Question updated successfully!");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const deleteQuestionMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/admin/questions?id=${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error);
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-questions"] });
      toast.success("Question deleted successfully!");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const handleCreateQuestion = () => {
    if (
      !newQuestion.title ||
      !newQuestion.description ||
      !newQuestion.points ||
      !newQuestion.category ||
      !newQuestion.flag
    ) {
      toast.error("Please fill in all fields");
      return;
    }
    createQuestionMutation.mutate(newQuestion);
  };

  const handleEditQuestion = () => {
    if (
      !newQuestion.title ||
      !newQuestion.description ||
      !newQuestion.points ||
      !newQuestion.category
    ) {
      toast.error("Please fill in required fields");
      return;
    }
    updateQuestionMutation.mutate({ ...newQuestion, id: editingQuestion!.id });
  };

  const handleDeleteQuestion = (id: string) => {
    deleteQuestionMutation.mutate(id);
  };

  const openEditDialog = (question: Question) => {
    setIsEditMode(true);
    setEditingQuestion(question);
    setNewQuestion({
      title: question.title,
      description: question.description,
      objective: question.objective || "",
      notes: question.notes || "",
      hints: question.hints?.join("\n") || "",
      points: question.points.toString(),
      category: question.category,
      flag: question.flag,
      resources: question.resources?.join("\n") || "",
    });
    setIsCreateDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-semibold">Question Management</h2>
            <p className="text-muted-foreground">
              Create and track CTF challenges
            </p>
          </div>
          <CreateEditQuestionDialog
            isOpen={isCreateDialogOpen}
            isEditMode={isEditMode}
            newQuestion={newQuestion}
            setNewQuestion={setNewQuestion}
            onCreate={handleCreateQuestion}
            onEdit={handleEditQuestion}
            isCreating={createQuestionMutation.isPending}
            isUpdating={updateQuestionMutation.isPending}
            onOpenChange={(open) => {
              setIsCreateDialogOpen(open);
              if (!open) {
                setIsEditMode(false);
                setEditingQuestion(null);
                setNewQuestion({
                  title: "",
                  description: "",
                  objective: "",
                  notes: "",
                  hints: "",
                  points: "",
                  category: "",
                  flag: "",
                  resources: "",
                });
              }
            }}
          />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Questions and Solving Teams</CardTitle>
          <CardDescription>
            View which teams have solved each question
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : (
            <QuestionTable
              questions={questions || []}
              teams={teams || []}
              teamMap={teamMap}
              onViewQuestion={setSelectedQuestion}
              onEditQuestion={openEditDialog}
              onDeleteQuestion={handleDeleteQuestion}
            />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Teams and Solved Questions</CardTitle>
          <CardDescription>
            View which questions each team has solved
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : (
            <TeamTable
              teams={teams || []}
              questions={questions || []}
              onViewTeam={setSelectedTeamForQuestions}
            />
          )}
        </CardContent>
      </Card>

      <QuestionDetailsDialog
        selectedQuestion={selectedQuestion}
        teams={teams || []}
        teamMap={teamMap}
        onClose={() => setSelectedQuestion(null)}
      />

      <TeamDetailsDialog
        selectedTeam={selectedTeamForQuestions}
        questions={questions || []}
        onClose={() => setSelectedTeamForQuestions(null)}
      />
    </div>
  );
};

export default AdminQuestionsPage;
