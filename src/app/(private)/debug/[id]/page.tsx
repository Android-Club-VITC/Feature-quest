"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Editor from "@monaco-editor/react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import { Badge } from "@/src/components/ui/badge";
import { Button } from "@/src/components/ui/button";
import { Skeleton } from "@/src/components/ui/skeleton";
import { ArrowLeft, Play, RotateCcw } from "lucide-react";
import Link from "next/link";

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

const DebugChallengePage = () => {
  const params = useParams();
  const id = params.id as string;

  const [code, setCode] = useState<string>("");
  const [output, setOutput] = useState<string>("");
  const [isRunning, setIsRunning] = useState(false);

  const {
    data: challenge,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["debug-challenge", id],
    queryFn: async (): Promise<DebugChallenge> => {
      const response = await fetch(`/api/debug-challenges/${id}`);
      if (!response.ok) throw new Error("Failed to fetch debug challenge");
      return await response.json();
    },
  });

  useEffect(() => {
    if (challenge) {
      setCode(challenge.debugCode);
    }
  }, [challenge]);

  const handleRunCode = async () => {
    if (!challenge) return;

    setIsRunning(true);
    setOutput("");

    try {
      // For now, just simulate running the code
      // In a real implementation, you'd send the code to a backend for execution
      setTimeout(() => {
        setOutput(
          "Code execution simulation...\nThis would run the code and show output."
        );
        setIsRunning(false);
      }, 2000);
    } catch (error) {
      setOutput("Error running code");
      setIsRunning(false);
    }
  };

  const handleResetCode = () => {
    if (challenge) {
      setCode(challenge.debugCode);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto py-8">
        <div className="mb-6">
          <Skeleton className="h-8 w-64" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-32 w-full" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-3/4" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-64 w-full" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (error || !challenge) {
    return (
      <div className="container mx-auto py-8">
        <Link href="/debug">
          <Button variant="outline" className="mb-6">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Challenges
          </Button>
        </Link>
        <div className="text-center text-red-500">
          Failed to load debug challenge. Please try again later.
        </div>
      </div>
    );
  }

  const getLanguageFromString = (lang: string) => {
    const languageMap: { [key: string]: string } = {
      python: "python",
      javascript: "javascript",
      java: "java",
      cpp: "cpp",
      c: "c",
      go: "go",
      rust: "rust",
    };
    return languageMap[lang.toLowerCase()] || "plaintext";
  };

  return (
    <div className="container mx-auto py-8">
      <div className="mb-6">
        <Link href="/debug">
          <Button variant="outline" className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Challenges
          </Button>
        </Link>
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold">{challenge.title}</h1>
            <p className="text-muted-foreground mt-2">
              {challenge.description}
            </p>
          </div>
          <div className="flex gap-2">
            <Badge variant="secondary">{challenge.language}</Badge>
            <Badge variant="outline">{challenge.points} points</Badge>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Challenge Details */}
        <Card>
          <CardHeader>
            <CardTitle>Challenge Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="text-sm font-medium mb-2">Sample Input:</h4>
              <pre className="text-sm bg-muted p-3 rounded overflow-x-auto">
                {challenge.sampleInput}
              </pre>
            </div>
            <div>
              <h4 className="text-sm font-medium mb-2">Expected Output:</h4>
              <pre className="text-sm bg-muted p-3 rounded overflow-x-auto">
                {challenge.sampleOutput}
              </pre>
            </div>
            <div className="pt-4 border-t">
              <p className="text-sm text-muted-foreground">
                Solved by {challenge.solvedBy.length} teams
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Code Editor */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Code Editor</CardTitle>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleResetCode}
                  disabled={!challenge}
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Reset
                </Button>
                <Button
                  onClick={handleRunCode}
                  disabled={isRunning || !challenge}
                  size="sm"
                >
                  <Play className="h-4 w-4 mr-2" />
                  {isRunning ? "Running..." : "Run Code"}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-96 border rounded">
              <Editor
                height="100%"
                language={getLanguageFromString(challenge.language)}
                value={code}
                onChange={(value) => setCode(value || "")}
                theme="vs-dark"
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  lineNumbers: "on",
                  roundedSelection: false,
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                }}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Output */}
      {output && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Output</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="text-sm bg-muted p-3 rounded overflow-x-auto whitespace-pre-wrap">
              {output}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default DebugChallengePage;
