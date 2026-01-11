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

import DebugChallengeTable from "./components/DebugChallengeTable";
import TeamTable from "./components/TeamTable";
import CreateEditDebugChallengeDialog from "./components/CreateEditDebugChallengeDialog";
import DebugChallengeDetailsDialog from "./components/DebugChallengeDetailsDialog";
import TeamDetailsDialog from "./components/TeamDetailsDialog";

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

interface Team {
  id: string;
  name: string;
  solvedDebugChallenges: string[];
  pointsEarned: number;
  currentPoints: number;
  isVerified?: boolean;
}

const AdminDebugChallengesPage = () => {
  const { data: debugChallenges, isLoading: challengesLoading } = useQuery({
    queryKey: ["admin-debug-challenges"],
    queryFn: async (): Promise<DebugChallenge[]> => {
      const response = await fetch("/api/admin/debug-challenges");
      if (!response.ok) throw new Error("Failed to fetch debug challenges");
      const data = await response.json();
      return data.debugChallenges;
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

  const isLoading = challengesLoading || teamsLoading;

  // Create a map of team IDs to team names for display
  const teamMap = new Map(
    Array.isArray(teams) ? teams.map((team) => [team.id, team.name]) : []
  );

  // Create debug challenge form state
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingChallenge, setEditingChallenge] =
    useState<DebugChallenge | null>(null);
  const [newChallenge, setNewChallenge] = useState({
    id: "",
    title: "",
    language: "",
    description: "",
    debugCode: "",
    sampleInput: "",
    sampleOutput: "",
    points: "",
  });

  // Dialog states
  const [selectedChallenge, setSelectedChallenge] =
    useState<DebugChallenge | null>(null);
  const [selectedTeamForChallenges, setSelectedTeamForChallenges] =
    useState<Team | null>(null);

  const createChallengeMutation = useMutation({
    mutationFn: async (challengeData: typeof newChallenge) => {
      const response = await fetch("/api/admin/debug-challenges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...challengeData,
          points: Number(challengeData.points),
        }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error);
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-debug-challenges"] });
      setIsCreateDialogOpen(false);
      setNewChallenge({
        id: "",
        title: "",
        language: "",
        description: "",
        debugCode: "",
        sampleInput: "",
        sampleOutput: "",
        points: "",
      });
      toast.success("Debug challenge created successfully!");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const updateChallengeMutation = useMutation({
    mutationFn: async (
      challengeData: typeof newChallenge & { originalId: string }
    ) => {
      const { originalId, id, ...data } = challengeData;
      const response = await fetch("/api/admin/debug-challenges", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: originalId,
          ...data,
          points: Number(data.points),
        }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error);
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-debug-challenges"] });
      setIsCreateDialogOpen(false);
      setIsEditMode(false);
      setEditingChallenge(null);
      setNewChallenge({
        id: "",
        title: "",
        language: "",
        description: "",
        debugCode: "",
        sampleInput: "",
        sampleOutput: "",
        points: "",
      });
      toast.success("Debug challenge updated successfully!");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const deleteChallengeMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/admin/debug-challenges?id=${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error);
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-debug-challenges"] });
      toast.success("Debug challenge deleted successfully!");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const handleCreateChallenge = () => {
    if (
      !newChallenge.id ||
      !newChallenge.title ||
      !newChallenge.language ||
      !newChallenge.description ||
      !newChallenge.debugCode ||
      !newChallenge.sampleInput ||
      !newChallenge.sampleOutput ||
      !newChallenge.points
    ) {
      toast.error("Please fill in all required fields");
      return;
    }
    createChallengeMutation.mutate(newChallenge);
  };

  const handleEditChallenge = () => {
    if (!editingChallenge) return;
    updateChallengeMutation.mutate({
      ...newChallenge,
      originalId: editingChallenge.id,
    });
  };

  const handleDeleteChallenge = (id: string) => {
    deleteChallengeMutation.mutate(id);
  };

  const openEditDialog = (challenge: DebugChallenge) => {
    setIsEditMode(true);
    setEditingChallenge(challenge);
    setNewChallenge({
      id: challenge.id,
      title: challenge.title,
      language: challenge.language,
      description: challenge.description,
      debugCode: challenge.debugCode,
      sampleInput: challenge.sampleInput,
      sampleOutput: challenge.sampleOutput,
      points: challenge.points.toString(),
    });
    setIsCreateDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-semibold">
              Debug Challenge Management
            </h2>
            <p className="text-muted-foreground">
              Create and track debug challenges
            </p>
          </div>
          <CreateEditDebugChallengeDialog
            isOpen={isCreateDialogOpen}
            isEditMode={isEditMode}
            newChallenge={newChallenge}
            setNewChallenge={setNewChallenge}
            onCreate={handleCreateChallenge}
            onEdit={handleEditChallenge}
            isCreating={createChallengeMutation.isPending}
            isUpdating={updateChallengeMutation.isPending}
            onOpenChange={(open) => {
              setIsCreateDialogOpen(open);
              if (!open) {
                setIsEditMode(false);
                setEditingChallenge(null);
                setNewChallenge({
                  id: "",
                  title: "",
                  language: "",
                  description: "",
                  debugCode: "",
                  sampleInput: "",
                  sampleOutput: "",
                  points: "",
                });
              }
            }}
          />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Debug Challenges and Solving Teams</CardTitle>
          <CardDescription>
            View which teams have solved each debug challenge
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
            <DebugChallengeTable
              debugChallenges={debugChallenges || []}
              teams={teams || []}
              teamMap={teamMap}
              onViewChallenge={setSelectedChallenge}
              onEditChallenge={openEditDialog}
              onDeleteChallenge={handleDeleteChallenge}
            />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Teams and Solved Debug Challenges</CardTitle>
          <CardDescription>
            View which debug challenges each team has solved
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
              debugChallenges={debugChallenges || []}
              onViewTeam={setSelectedTeamForChallenges}
            />
          )}
        </CardContent>
      </Card>

      <DebugChallengeDetailsDialog
        selectedChallenge={selectedChallenge}
        teams={teams || []}
        teamMap={teamMap}
        onClose={() => setSelectedChallenge(null)}
      />

      <TeamDetailsDialog
        selectedTeam={selectedTeamForChallenges}
        debugChallenges={debugChallenges || []}
        onClose={() => setSelectedTeamForChallenges(null)}
      />
    </div>
  );
};

export default AdminDebugChallengesPage;
