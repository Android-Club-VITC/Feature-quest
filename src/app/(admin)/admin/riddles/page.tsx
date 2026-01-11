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
import { Button } from "@/src/components/ui/button";
import { Skeleton } from "@/src/components/ui/skeleton";

import RiddleTable from "./components/RiddleTable";
import TeamTable from "./components/TeamTable";
import CreateEditRiddleDialog from "./components/CreateEditRiddleDialog";
import RiddleDetailsDialog from "./components/RiddleDetailsDialog";
import TeamDetailsDialog from "./components/TeamDetailsDialog";

interface Riddle {
  id: string;
  name: string;
  description: string;
  points: number;
  resources?: string;
  answer: string;
  solvedBy: string[]; // team ids
}

interface Team {
  id: string;
  name: string;
  solvedRiddles: string[];
  pointsEarned: number;
  currentPoints: number;
  isVerified?: boolean;
}

const AdminRiddlesPage = () => {
  const { data: riddles, isLoading: riddlesLoading } = useQuery({
    queryKey: ["admin-riddles"],
    queryFn: async (): Promise<Riddle[]> => {
      const response = await fetch("/api/admin/riddles");
      if (!response.ok) throw new Error("Failed to fetch riddles");
      const data = await response.json();
      return data.riddles;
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

  const isLoading = riddlesLoading || teamsLoading;

  // Create a map of team IDs to team names for display
  const teamMap = new Map(
    Array.isArray(teams) ? teams.map((team) => [team.id, team.name]) : []
  );

  // Create riddle form state
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingRiddle, setEditingRiddle] = useState<Riddle | null>(null);
  const [newRiddle, setNewRiddle] = useState({
    name: "",
    description: "",
    points: "",
    resources: "",
    answer: "",
  });

  // Dialog states
  const [selectedRiddle, setSelectedRiddle] = useState<Riddle | null>(null);
  const [selectedTeamForRiddles, setSelectedTeamForRiddles] =
    useState<Team | null>(null);

  const createRiddleMutation = useMutation({
    mutationFn: async (riddleData: typeof newRiddle) => {
      const pointsNumber = Number(riddleData.points);
      if (isNaN(pointsNumber) || pointsNumber < 0) {
        throw new Error("Points must be a valid positive number");
      }
      const response = await fetch("/api/admin/riddles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...riddleData,
          points: pointsNumber,
        }),
      });
      if (!response.ok) throw new Error("Failed to create riddle");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-riddles"] });
      toast.success("Riddle created successfully");
      setIsCreateDialogOpen(false);
      setNewRiddle({
        name: "",
        description: "",
        points: "",
        resources: "",
        answer: "",
      });
    },
    onError: (error) => {
      toast.error(error.message || "Failed to create riddle");
    },
  });

  const updateRiddleMutation = useMutation({
    mutationFn: async ({
      id,
      riddleData,
    }: {
      id: string;
      riddleData: typeof newRiddle;
    }) => {
      const pointsNumber = Number(riddleData.points);
      if (isNaN(pointsNumber) || pointsNumber < 0) {
        throw new Error("Points must be a valid positive number");
      }
      const response = await fetch(`/api/admin/riddles/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...riddleData,
          points: pointsNumber,
        }),
      });
      if (!response.ok) throw new Error("Failed to update riddle");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-riddles"] });
      toast.success("Riddle updated successfully");
      setIsCreateDialogOpen(false);
      setIsEditMode(false);
      setEditingRiddle(null);
      setNewRiddle({
        name: "",
        description: "",
        points: "",
        resources: "",
        answer: "",
      });
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update riddle");
    },
  });

  const deleteRiddleMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/admin/riddles/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete riddle");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-riddles"] });
      toast.success("Riddle deleted successfully");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to delete riddle");
    },
  });

  const handleCreateRiddle = () => {
    createRiddleMutation.mutate(newRiddle);
  };

  const handleUpdateRiddle = () => {
    if (editingRiddle) {
      updateRiddleMutation.mutate({
        id: editingRiddle.id,
        riddleData: newRiddle,
      });
    }
  };

  const handleEditRiddle = (riddle: Riddle) => {
    setEditingRiddle(riddle);
    setIsEditMode(true);
    setNewRiddle({
      name: riddle.name,
      description: riddle.description,
      points: riddle.points.toString(),
      resources: riddle.resources || "",
      answer: riddle.answer,
    });
    setIsCreateDialogOpen(true);
  };

  const handleDeleteRiddle = (id: string) => {
    if (confirm("Are you sure you want to delete this riddle?")) {
      deleteRiddleMutation.mutate(id);
    }
  };

  const handleViewRiddleDetails = (riddle: Riddle) => {
    setSelectedRiddle(riddle);
  };

  const handleViewTeamRiddles = (team: Team) => {
    setSelectedTeamForRiddles(team);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">Riddles Management</h2>
            <p className="text-muted-foreground">
              Create and manage riddles for teams to solve
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Riddles</CardTitle>
              <CardDescription>Manage riddles</CardDescription>
            </CardHeader>
            <CardContent>
              <Skeleton className="h-64 w-full" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Teams</CardTitle>
              <CardDescription>
                View teams and their solved riddles
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Skeleton className="h-64 w-full" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Riddles Management</h2>
          <p className="text-muted-foreground">
            Create and manage riddles for teams to solve
          </p>
        </div>
        <Button
          onClick={() => {
            setIsCreateDialogOpen(true);
            setIsEditMode(false);
            setEditingRiddle(null);
            setNewRiddle({
              name: "",
              description: "",
              points: "",
              resources: "",
              answer: "",
            });
          }}
        >
          Add Riddle
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Riddles</CardTitle>
            <CardDescription>Manage riddles</CardDescription>
          </CardHeader>
          <CardContent>
            <RiddleTable
              riddles={riddles || []}
              teamMap={teamMap}
              onEdit={handleEditRiddle}
              onDelete={handleDeleteRiddle}
              onViewDetails={handleViewRiddleDetails}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Teams</CardTitle>
            <CardDescription>
              View teams and their solved riddles
            </CardDescription>
          </CardHeader>
          <CardContent>
            <TeamTable
              teams={teams || []}
              onViewRiddles={handleViewTeamRiddles}
            />
          </CardContent>
        </Card>
      </div>

      <CreateEditRiddleDialog
        isOpen={isCreateDialogOpen}
        onClose={() => {
          setIsCreateDialogOpen(false);
          setIsEditMode(false);
          setEditingRiddle(null);
        }}
        onSubmit={isEditMode ? handleUpdateRiddle : handleCreateRiddle}
        riddle={newRiddle}
        setRiddle={setNewRiddle}
        isEditMode={isEditMode}
        isLoading={
          createRiddleMutation.isPending || updateRiddleMutation.isPending
        }
      />

      {selectedRiddle && (
        <RiddleDetailsDialog
          riddle={selectedRiddle}
          teamMap={teamMap}
          onClose={() => setSelectedRiddle(null)}
        />
      )}

      {selectedTeamForRiddles && (
        <TeamDetailsDialog
          team={selectedTeamForRiddles}
          riddles={riddles || []}
          onClose={() => setSelectedTeamForRiddles(null)}
        />
      )}
    </div>
  );
};

export default AdminRiddlesPage;
