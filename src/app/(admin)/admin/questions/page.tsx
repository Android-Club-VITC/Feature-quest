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
import { Button } from "@/src/components/ui/button";
import { AdminNav } from "@/src/components/admin";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/src/components/ui/dialog";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import { Textarea } from "@/src/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/components/ui/select";

interface Question {
  id: string;
  title: string;
  description: string;
  points: number;
  category: string;
  solvedBy: string[]; // team ids
}

interface Team {
  id: string;
  name: string;
  solvedQuestions: string[];
  pointsEarned: number;
  currentPoints: number;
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
  const teamMap = new Map(teams?.map((team) => [team.id, team.name]) || []);

  // Create question form state
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newQuestion, setNewQuestion] = useState({
    title: "",
    description: "",
    points: "",
    category: "",
    flag: "",
  });

  // Dialog states
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(
    null
  );
  const [selectedTeamForQuestions, setSelectedTeamForQuestions] =
    useState<Team | null>(null);

  const createQuestionMutation = useMutation({
    mutationFn: async (questionData: typeof newQuestion) => {
      const response = await fetch("/api/admin/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(questionData),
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
        points: "",
        category: "",
        flag: "",
      });
      toast.success("Question created successfully!");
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

  return (
    <div className="container mx-auto p-6 space-y-6">
      <AdminNav />

      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-semibold">Question Management</h2>
            <p className="text-muted-foreground">
              Create and track CTF challenges
            </p>
          </div>
          <Dialog
            open={isCreateDialogOpen}
            onOpenChange={setIsCreateDialogOpen}
          >
            <DialogTrigger asChild>
              <Button>Create Question</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>Create New Question</DialogTitle>
                <DialogDescription>
                  Add a new CTF challenge for teams to solve.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="title" className="text-right">
                    Title
                  </Label>
                  <Input
                    id="title"
                    value={newQuestion.title}
                    onChange={(e) =>
                      setNewQuestion((prev) => ({
                        ...prev,
                        title: e.target.value,
                      }))
                    }
                    className="col-span-3"
                    placeholder="Question title"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="description" className="text-right">
                    Description
                  </Label>
                  <Textarea
                    id="description"
                    value={newQuestion.description}
                    onChange={(e) =>
                      setNewQuestion((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    className="col-span-3"
                    placeholder="Question description and hints"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="points" className="text-right">
                    Points
                  </Label>
                  <Input
                    id="points"
                    type="number"
                    value={newQuestion.points}
                    onChange={(e) =>
                      setNewQuestion((prev) => ({
                        ...prev,
                        points: e.target.value,
                      }))
                    }
                    className="col-span-3"
                    placeholder="100"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="category" className="text-right">
                    Category
                  </Label>
                  <Select
                    value={newQuestion.category}
                    onValueChange={(value) =>
                      setNewQuestion((prev) => ({ ...prev, category: value }))
                    }
                  >
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Cryptography">Cryptography</SelectItem>
                      <SelectItem value="Web Security">Web Security</SelectItem>
                      <SelectItem value="Forensics">Forensics</SelectItem>
                      <SelectItem value="Reverse Engineering">
                        Reverse Engineering
                      </SelectItem>
                      <SelectItem value="Binary Exploitation">
                        Binary Exploitation
                      </SelectItem>
                      <SelectItem value="Miscellaneous">
                        Miscellaneous
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="flag" className="text-right">
                    Flag
                  </Label>
                  <Input
                    id="flag"
                    value={newQuestion.flag}
                    onChange={(e) =>
                      setNewQuestion((prev) => ({
                        ...prev,
                        flag: e.target.value,
                      }))
                    }
                    className="col-span-3"
                    placeholder="CTF{correct_flag_here}"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="submit"
                  onClick={handleCreateQuestion}
                  disabled={createQuestionMutation.isPending}
                >
                  {createQuestionMutation.isPending
                    ? "Creating..."
                    : "Create Question"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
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
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Question</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Points</TableHead>
                    <TableHead>Solved By Teams</TableHead>
                    <TableHead>Solve Count</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {questions?.map((question) => (
                    <TableRow key={question.id}>
                      <TableCell className="font-medium">
                        {question.title}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{question.category}</Badge>
                      </TableCell>
                      <TableCell>{question.points}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {question.solvedBy.length > 0 ? (
                            question.solvedBy.slice(0, 2).map((teamId) => (
                              <Badge key={teamId} variant="secondary">
                                {teamMap.get(teamId) || teamId}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-sm text-muted-foreground">
                              None
                            </span>
                          )}
                          {question.solvedBy.length > 2 && (
                            <Badge variant="outline">
                              +{question.solvedBy.length - 2} more
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{question.solvedBy.length}</TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedQuestion(question)}
                        >
                          View Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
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
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Team Name</TableHead>
                    <TableHead>Current Points</TableHead>
                    <TableHead>Total Points</TableHead>
                    <TableHead>Solved Questions</TableHead>
                    <TableHead>Solve Count</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {teams?.map((team) => (
                    <TableRow key={team.id}>
                      <TableCell className="font-medium">{team.name}</TableCell>
                      <TableCell>{team.currentPoints}</TableCell>
                      <TableCell>{team.pointsEarned}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {(team.solvedQuestions || []).length > 0 ? (
                            <>
                              {(team.solvedQuestions || [])
                                .slice(0, 2)
                                .map((qId) => {
                                  const question = questions?.find(
                                    (q) => q.id === qId
                                  );
                                  return (
                                    <Badge key={qId} variant="secondary">
                                      {question?.title || qId}
                                    </Badge>
                                  );
                                })}
                              {(team.solvedQuestions || []).length > 2 && (
                                <Badge variant="outline">
                                  +{(team.solvedQuestions || []).length - 2}{" "}
                                  more
                                </Badge>
                              )}
                            </>
                          ) : (
                            <span className="text-sm text-muted-foreground">
                              None
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {(team.solvedQuestions || []).length}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedTeamForQuestions(team)}
                        >
                          View Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Question Details Dialog - Shows which teams solved this question */}
      <Dialog
        open={!!selectedQuestion}
        onOpenChange={() => setSelectedQuestion(null)}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedQuestion?.title}</DialogTitle>
            <DialogDescription>
              Teams that solved this question
            </DialogDescription>
          </DialogHeader>
          {selectedQuestion && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Category
                  </p>
                  <Badge variant="outline">{selectedQuestion.category}</Badge>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Points
                  </p>
                  <p className="text-lg font-semibold">
                    {selectedQuestion.points}
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm font-medium text-muted-foreground">
                    Description
                  </p>
                  <p className="text-sm">{selectedQuestion.description}</p>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-muted-foreground mb-2">
                  Teams that solved ({selectedQuestion.solvedBy.length})
                </p>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {selectedQuestion.solvedBy.length > 0 ? (
                    selectedQuestion.solvedBy.map((teamId) => {
                      const team = teams?.find((t) => t.id === teamId);
                      return (
                        <div
                          key={teamId}
                          className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent"
                        >
                          <div>
                            <p className="font-medium">
                              {teamMap.get(teamId) || teamId}
                            </p>
                            {team && (
                              <p className="text-sm text-muted-foreground">
                                {team.currentPoints} points • Solved{" "}
                                {team.solvedQuestions?.length || 0} questions
                              </p>
                            )}
                          </div>
                          <Badge variant="secondary">Solved</Badge>
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <p>No teams have solved this question yet</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedQuestion(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Team Questions Dialog - Shows which questions this team solved */}
      <Dialog
        open={!!selectedTeamForQuestions}
        onOpenChange={() => setSelectedTeamForQuestions(null)}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedTeamForQuestions?.name}</DialogTitle>
            <DialogDescription>Questions solved by this team</DialogDescription>
          </DialogHeader>
          {selectedTeamForQuestions && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Current Points
                  </p>
                  <p className="text-lg font-semibold">
                    {selectedTeamForQuestions.currentPoints}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Total Points
                  </p>
                  <p className="text-lg font-semibold">
                    {selectedTeamForQuestions.pointsEarned}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Questions Solved
                  </p>
                  <p className="text-lg font-semibold">
                    {(selectedTeamForQuestions.solvedQuestions || []).length}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-muted-foreground mb-2">
                  Solved Questions (
                  {(selectedTeamForQuestions.solvedQuestions || []).length})
                </p>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {(selectedTeamForQuestions.solvedQuestions || []).length >
                  0 ? (
                    (selectedTeamForQuestions.solvedQuestions || []).map(
                      (qId) => {
                        const question = questions?.find((q) => q.id === qId);
                        return question ? (
                          <div
                            key={qId}
                            className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent"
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
                            <Badge variant="default">Solved</Badge>
                          </div>
                        ) : (
                          <div
                            key={qId}
                            className="p-3 border rounded-lg text-muted-foreground"
                          >
                            Question not found (ID: {qId})
                          </div>
                        );
                      }
                    )
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <p>This team hasn&apos;t solved any questions yet</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setSelectedTeamForQuestions(null)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminQuestionsPage;
