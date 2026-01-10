"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import { Badge } from "@/src/components/ui/badge";
import { Skeleton } from "@/src/components/ui/skeleton";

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

const DebugPage = () => {
  const {
    data: debugChallenges,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["debug-challenges"],
    queryFn: async (): Promise<DebugChallenge[]> => {
      const response = await fetch("/api/debug-challenges");
      if (!response.ok) throw new Error("Failed to fetch debug challenges");
      const data = await response.json();
      return data.debugChallenges;
    },
  });

  if (isLoading) {
    return (
      <div className="container mx-auto py-8">
        <h1 className="text-3xl font-bold mb-8">Debug Challenges</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-2/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto py-8">
        <h1 className="text-3xl font-bold mb-8">Debug Challenges</h1>
        <div className="text-center text-red-500">
          Failed to load debug challenges. Please try again later.
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-8">Debug Challenges</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {debugChallenges?.map((challenge) => (
          <Link key={challenge.id} href={`/debug/${challenge.id}`}>
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-xl">{challenge.title}</CardTitle>
                    <CardDescription className="mt-1">
                      {challenge.description}
                    </CardDescription>
                  </div>
                  <Badge variant="secondary">{challenge.language}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Points:</span>
                    <Badge variant="outline">{challenge.points}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Solved by:</span>
                    <span className="text-sm text-muted-foreground">
                      {challenge.solvedBy.length} teams
                    </span>
                  </div>
                  <div className="pt-2">
                    <h4 className="text-sm font-medium mb-2">Sample Input:</h4>
                    <pre className="text-xs bg-muted p-2 rounded overflow-x-auto">
                      {challenge.sampleInput}
                    </pre>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium mb-2">
                      Expected Output:
                    </h4>
                    <pre className="text-xs bg-muted p-2 rounded overflow-x-auto">
                      {challenge.sampleOutput}
                    </pre>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
      {debugChallenges?.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <p>No debug challenges available yet.</p>
        </div>
      )}
    </div>
  );
};

export default DebugPage;
