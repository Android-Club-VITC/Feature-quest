"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Editor from "@monaco-editor/react";
import { ArrowLeft, Play, RotateCcw } from "lucide-react";
import Link from "next/link";
import { PageLayout } from "@/src/components/layout/PageLayout";

interface DebugChallenge {
  id: string;
  title: string;
  language: string;
  description: string;
  debugCode: string;
  sampleInput: string;
  sampleOutput: string;
  points: number;
  isSolved: boolean;
  earnedScore: number;
  solvedBy: { team: string; score: number }[];
}

const decodeUnicode = (str: string) => {
  return str.replace(/\\u[\dA-F]{4}/gi, (match) => {
    return String.fromCharCode(parseInt(match.replace(/\\u/g, ""), 16));
  });
};

const DebugChallengePage = () => {
  const params = useParams();
  const id = params.id as string;
  const queryClient = useQueryClient();

  const [code, setCode] = useState("");
  const [output, setOutput] = useState("");
  const [isRunning, setIsRunning] = useState(false);

  const {
    data: challenge,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["debug-challenge", id],
    queryFn: async (): Promise<DebugChallenge> => {
      const res = await fetch(`/api/debug-challenges/${id}`);
      if (!res.ok) throw new Error("Failed to fetch debug challenge");
      return res.json();
    },
  });

  useEffect(() => {
    if (challenge) {
      setCode(decodeUnicode(challenge.debugCode.replace(/\\n/g, "\n")));
    }
  }, [challenge]);

  const handleRunCode = async () => {
    if (!challenge) return;
    setIsRunning(true);
    setOutput("");

    try {
      const res = await fetch(`/api/debug-challenges/${id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });

      const result = await res.json();

      if (res.ok && result.testcases?.status === "passed") {
        const earned = result.points?.earned ?? 0;
        const max = result.points?.max ?? 0;
        const similarity = result.similarity?.score ?? 0;

        queryClient.invalidateQueries({ queryKey: ["debug-challenge", id] });

        setOutput(
          `SUCCESS\n\nSIMILARITY: ${similarity}%\nTOKENS: ${earned}/${max}`
        );
      } else {
        setOutput(`FAILED\n\n${result.testcases?.reason || result.error}`);
      }
    } catch {
      setOutput("SYSTEM ERROR");
    } finally {
      setIsRunning(false);
    }
  };

  if (isLoading || error || !challenge) {
    return (
      <PageLayout watermark="DEBUG" sectionIndex="03">
        <div className="p-20 text-center font-mono text-muted-foreground">
          LOADING MODULE...
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout watermark="DEBUG" sectionIndex="03">
      <div className="space-y-10">
        {/* HEADER */}
        <div className="data-slab">
          <div className="system-label mb-2">ACTIVE DEBUG TASK</div>
          <h1 className="text-4xl font-bold uppercase tracking-tight">
            {challenge.title}
          </h1>
          <p className="text-muted-foreground mt-2 max-w-2xl">
            {challenge.description}
          </p>
        </div>

        {/* INFO BAR */}
        <div className="grid grid-cols-3 border-brutal">
          <div className="p-6 text-center bg-secondary/40 border-r-brutal">
            <div className="font-mono text-3xl font-bold">
              {challenge.points}
            </div>
            <div className="system-label mt-2">TOKENS</div>
          </div>

          <div className="p-6 text-center border-r-brutal">
            <div className="font-mono text-3xl font-bold">
              {challenge.language.toUpperCase()}
            </div>
            <div className="system-label mt-2">LANGUAGE</div>
          </div>

          <div className="p-6 text-center bg-surface-sunken">
            <div className="font-mono text-3xl font-bold text-success">
              {challenge.solvedBy.length}
            </div>
            <div className="system-label mt-2">SOLVED BY</div>
          </div>
        </div>

        {/* EDITOR */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 border-brutal">
          {/* DETAILS */}
          <div className="p-8 border-r-brutal">
            <div className="system-label mb-3">TEST DATA</div>

            <div className="mb-6">
              <p className="font-mono text-sm mb-2">SAMPLE INPUT</p>
              <pre className="bg-muted p-3 border-brutal text-sm overflow-x-auto max-w-full">
                {challenge.sampleInput.replace(/\\n/g, "\n")}
              </pre>
            </div>

            <div>
              <p className="font-mono text-sm mb-2">EXPECTED OUTPUT</p>
              <pre className="bg-muted p-3 border-brutal text-sm overflow-x-auto max-w-full">
                {challenge.sampleOutput.replace(/\\n/g, "\n")}
              </pre>
            </div>
          </div>

          {/* CODE */}
          <div className="p-8">
            <div className="flex justify-between mb-4">
              <div className="system-label">CODE CONSOLE</div>

              <div className="flex gap-3">
                <button
                  onClick={() =>
                    setCode(
                      decodeUnicode(challenge.debugCode.replace(/\\n/g, "\n"))
                    )
                  }
                  className="btn-secondary"
                >
                  <RotateCcw size={14} />
                  RESET
                </button>

                <button
                  onClick={handleRunCode}
                  disabled={isRunning}
                  className="btn-primary"
                >
                  <Play size={14} />
                  {isRunning ? "RUNNING..." : "EXECUTE"}
                </button>
              </div>
            </div>

            <div className="h-[420px] border-brutal">
              <Editor
                height="100%"
                language={challenge.language}
                value={code}
                onChange={(v) => setCode(v || "")}
                theme="vs-dark"
                options={{ minimap: { enabled: false } }}
              />
            </div>
          </div>
        </div>

        {/* OUTPUT */}
        {output && (
          <div className="border-brutal bg-muted p-6">
            <div className="system-label mb-3">SYSTEM OUTPUT</div>
            <pre className="font-mono text-sm whitespace-pre-wrap overflow-x-auto max-w-full">
              {output.replace(/\\n/g, "\n")}
            </pre>
          </div>
        )}

        <Link href="/debug" className="inline-block mt-4 font-mono underline">
          ← RETURN TO MODULE
        </Link>
      </div>
    </PageLayout>
  );
};

export default DebugChallengePage;
