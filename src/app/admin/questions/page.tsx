"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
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
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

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

  const isLoading = questionsLoading || teamsLoading;

  // Create a map of team id to team name
  const teamMap = new Map(teams?.map((team) => [team.id, team.name]) || []);

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" asChild>
            <Link href="/dashboard">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Admin Panel</h1>
            <p className="text-muted-foreground">
              System administration and management
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/admin">Users</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/admin/teams">Teams</Link>
          </Button>
          <Button variant="default" asChild>
            <Link href="/admin/questions">Questions</Link>
          </Button>
        </div>
      </div>

      <div className="space-y-6">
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
                          {question.solvedBy.map((teamId) => (
                            <Badge key={teamId} variant="secondary">
                              {teamMap.get(teamId) || teamId}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>{question.solvedBy.length}</TableCell>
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
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {teams?.map((team) => (
                    <TableRow key={team.id}>
                      <TableCell className="font-medium">{team.name}</TableCell>
                      <TableCell>{team.currentPoints}</TableCell>
                      <TableCell>{team.pointsEarned}</TableCell>
                      <TableCell>
                        <div className="text-sm text-muted-foreground">
                          {(team.solvedQuestions || []).length > 0 ? (
                            <span>
                              {(team.solvedQuestions || []).length} questions
                            </span>
                          ) : (
                            <span>None</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {(team.solvedQuestions || []).length}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminQuestionsPage;
