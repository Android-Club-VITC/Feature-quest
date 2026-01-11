"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/src/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/components/ui/table";
import { Badge } from "@/src/components/ui/badge";
import { Skeleton } from "@/src/components/ui/skeleton";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/src/components/ui/alert-dialog";

interface TeamMember {
  id: string;
  name: string;
  email: string;
}

interface Team {
  id: string;
  name: string;
  teamleadId: string;
  teamleadName: string;
  members: TeamMember[];
  pointsEarned: number;
  currentPoints: number;
  solvedQuestions: string[];
  isVerified: boolean;
  joinCode: string;
  createdAt: string;
}

interface Question {
  id: string;
  title: string;
  description: string;
  points: number;
  category: string;
}

export default function TeamsAdminPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [teamForQuestions, setTeamForQuestions] = useState<Team | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [teamToVerify, setTeamToVerify] = useState<Team | null>(null);
  const [teamToUnverify, setTeamToUnverify] = useState<Team | null>(null);
  const [teamToDelete, setTeamToDelete] = useState<Team | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchTeams = async () => {
    try {
      const response = await fetch("/api/admin/teams");
      const data = await response.json();

      if (response.ok) {
        setTeams(Array.isArray(data.teams) ? data.teams : []);
      } else {
        toast.error(data.error || "Failed to fetch teams");
      }
    } catch (error) {
      console.error("Error fetching teams:", error);
      toast.error("Failed to fetch teams");
    } finally {
      setLoading(false);
    }
  };

  const fetchQuestions = async () => {
    try {
      const response = await fetch("/api/admin/questions");
      const data = await response.json();

      if (response.ok) {
        setQuestions(data.questions);
      } else {
        toast.error(data.error || "Failed to fetch questions");
      }
    } catch (error) {
      console.error("Error fetching questions:", error);
      toast.error("Failed to fetch questions");
    }
  };

  useEffect(() => {
    fetchTeams();
    fetchQuestions();
  }, []);

  const handleVerifyTeam = async (teamId: string, verify: boolean) => {
    setIsVerifying(true);
    try {
      const response = await fetch("/api/admin/teams/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ teamId, isVerified: verify }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(
          verify ? "Team verified successfully" : "Team unverified successfully"
        );
        fetchTeams();
        setSelectedTeam(null);
        setTeamToVerify(null);
        setTeamToUnverify(null);
      } else {
        toast.error(data.error || "Failed to update team verification");
      }
    } catch (error) {
      console.error("Error verifying team:", error);
      toast.error("Failed to update team verification");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleDeleteTeam = async (teamId: string) => {
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/admin/teams/${teamId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (response.ok) {
        toast.success("Team deleted successfully");
        fetchTeams();
        setTeamToDelete(null);
      } else {
        toast.error(data.error || "Failed to delete team");
      }
    } catch (error) {
      console.error("Error deleting team:", error);
      toast.error("Failed to delete team");
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-4">
        <Card>
          <CardHeader>
            <CardTitle>Teams Management</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4">
      <Card>
        <CardHeader>
          <CardTitle>Teams Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Team Name</TableHead>
                  <TableHead>Team Lead</TableHead>
                  <TableHead>Members</TableHead>
                  <TableHead>Current Points</TableHead>
                  <TableHead>Total Points</TableHead>
                  <TableHead>Solved Questions</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Join Code</TableHead>
                  <TableHead>Created At</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {teams.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center">
                      No teams found
                    </TableCell>
                  </TableRow>
                ) : (
                  teams.map((team) => (
                    <TableRow key={team.id}>
                      <TableCell className="font-medium">{team.name}</TableCell>
                      <TableCell>{team.teamleadName}</TableCell>
                      <TableCell>{team.members?.length || 0} members</TableCell>
                      <TableCell>{team.currentPoints}</TableCell>
                      <TableCell>{team.pointsEarned}</TableCell>
                      <TableCell>
                        {(team.solvedQuestions || []).length}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={team.isVerified ? "default" : "secondary"}
                        >
                          {team.isVerified ? "Verified" : "Unverified"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <code className="text-xs">{team.joinCode}</code>
                      </TableCell>
                      <TableCell>
                        {new Date(team.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedTeam(team)}
                          >
                            View Details
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setTeamForQuestions(team)}
                          >
                            View Questions
                          </Button>
                          {!team.isVerified ? (
                            <Button
                              variant="default"
                              size="sm"
                              onClick={() => setTeamToVerify(team)}
                              disabled={isVerifying}
                            >
                              Verify
                            </Button>
                          ) : (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => setTeamToUnverify(team)}
                              disabled={isVerifying}
                            >
                              Unverify
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setTeamToDelete(team)}
                          >
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Team Details Dialog */}
      <Dialog open={!!selectedTeam} onOpenChange={() => setSelectedTeam(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedTeam?.name}</DialogTitle>
            <DialogDescription>Team details and members</DialogDescription>
          </DialogHeader>
          {selectedTeam && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Team Lead
                  </p>
                  <p>{selectedTeam.teamleadName}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Current Points
                  </p>
                  <p>{selectedTeam.currentPoints}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Total Points
                  </p>
                  <p>{selectedTeam.pointsEarned}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Solved Questions
                  </p>
                  <p>{(selectedTeam.solvedQuestions || []).length}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Status
                  </p>
                  <Badge
                    variant={selectedTeam.isVerified ? "default" : "secondary"}
                  >
                    {selectedTeam.isVerified ? "Verified" : "Unverified"}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Join Code
                  </p>
                  <code className="text-xs">{selectedTeam.joinCode}</code>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-muted-foreground mb-2">
                  Team Members ({selectedTeam.members?.length || 0})
                </p>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {selectedTeam.members && selectedTeam.members.length > 0 ? (
                    selectedTeam.members.map((member) => (
                      <div
                        key={member.id}
                        className="flex items-center justify-between p-2 border rounded"
                      >
                        <div>
                          <p className="font-medium">{member.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {member.email}
                          </p>
                        </div>
                        {member.id === selectedTeam.teamleadId && (
                          <Badge variant="outline">Team Lead</Badge>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      No members found
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedTeam(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Verify Team Confirmation Dialog */}
      <AlertDialog
        open={!!teamToVerify}
        onOpenChange={() => setTeamToVerify(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Verify Team</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to verify the team &quot;
              {teamToVerify?.name}&quot;? This will allow the team to
              participate in competitions and appear on the leaderboard. This
              action can be reversed later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                teamToVerify && handleVerifyTeam(teamToVerify.id, true)
              }
              className="bg-chart-4 hover:bg-chart-4/90"
            >
              Verify Team
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Unverify Team Confirmation Dialog */}
      <AlertDialog
        open={!!teamToUnverify}
        onOpenChange={() => setTeamToUnverify(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Unverify Team</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to unverify the team &quot;
              {teamToUnverify?.name}&quot;? This will remove the team from
              competitions and hide them from the leaderboard. The team will
              need to be verified again to participate.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                teamToUnverify && handleVerifyTeam(teamToUnverify.id, false)
              }
              className="bg-destructive hover:bg-destructive/90"
            >
              Unverify Team
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Team Confirmation Dialog */}
      <AlertDialog
        open={!!teamToDelete}
        onOpenChange={() => setTeamToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Team</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the team &quot;
              {teamToDelete?.name}&quot;? This action cannot be undone. All team
              members will be removed from the team, and all references to this
              team will be deleted from questions, debug challenges, and
              features.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => teamToDelete && handleDeleteTeam(teamToDelete.id)}
              className="bg-destructive hover:bg-destructive/90"
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete Team"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Team Questions Dialog - Shows solved questions */}
      <Dialog
        open={!!teamForQuestions}
        onOpenChange={() => setTeamForQuestions(null)}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{teamForQuestions?.name}</DialogTitle>
            <DialogDescription>Questions solved by this team</DialogDescription>
          </DialogHeader>
          {teamForQuestions && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Current Points
                  </p>
                  <p className="text-lg font-semibold">
                    {teamForQuestions.currentPoints}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Total Points
                  </p>
                  <p className="text-lg font-semibold">
                    {teamForQuestions.pointsEarned}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Questions Solved
                  </p>
                  <p className="text-lg font-semibold">
                    {(teamForQuestions.solvedQuestions || []).length}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-muted-foreground mb-2">
                  Solved Questions (
                  {(teamForQuestions.solvedQuestions || []).length})
                </p>
                <div className="space-y-2 max-h-[400px] overflow-y-auto">
                  {(teamForQuestions.solvedQuestions || []).length > 0 ? (
                    (teamForQuestions.solvedQuestions || []).map((qId) => {
                      const question = questions.find((q) => q.id === qId);
                      return question ? (
                        <div
                          key={qId}
                          className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent transition-colors"
                        >
                          <div className="flex-1">
                            <p className="font-medium">{question.title}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="outline" className="text-xs">
                                {question.category}
                              </Badge>
                              <span className="text-sm text-muted-foreground">
                                {question.points} points
                              </span>
                            </div>
                          </div>
                          <Badge variant="default">✓ Solved</Badge>
                        </div>
                      ) : (
                        <div
                          key={qId}
                          className="p-3 border rounded-lg text-muted-foreground"
                        >
                          Question not found (ID: {qId})
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-center py-12 text-muted-foreground">
                      <p className="text-lg">No questions solved yet</p>
                      <p className="text-sm mt-1">
                        This team hasn&apos;t completed any challenges
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setTeamForQuestions(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
