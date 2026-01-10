import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { Badge } from "@/src/components/ui/badge";
import { Button } from "@/src/components/ui/button";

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

interface DebugChallengeDetailsDialogProps {
  selectedChallenge: DebugChallenge | null;
  teams: Team[];
  teamMap: Map<string, string>;
  onClose: () => void;
}

const DebugChallengeDetailsDialog: React.FC<
  DebugChallengeDetailsDialogProps
> = ({ selectedChallenge, teams, teamMap, onClose }) => {
  return (
    <Dialog open={!!selectedChallenge} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{selectedChallenge?.title}</DialogTitle>
          <DialogDescription>
            Teams that solved this debug challenge
          </DialogDescription>
        </DialogHeader>
        {selectedChallenge && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Language
                </p>
                <Badge variant="outline">{selectedChallenge.language}</Badge>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Points
                </p>
                <p className="text-lg font-semibold">
                  {selectedChallenge.points}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-sm font-medium text-muted-foreground">
                  Description
                </p>
                <p className="text-sm">{selectedChallenge.description}</p>
              </div>
              <div className="col-span-2">
                <p className="text-sm font-medium text-muted-foreground">
                  Debug Code
                </p>
                <pre className="text-sm bg-muted p-2 rounded overflow-x-auto">
                  {selectedChallenge.debugCode}
                </pre>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Sample Input
                </p>
                <pre className="text-sm bg-muted p-2 rounded">
                  {selectedChallenge.sampleInput}
                </pre>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Sample Output
                </p>
                <pre className="text-sm bg-muted p-2 rounded">
                  {selectedChallenge.sampleOutput}
                </pre>
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-muted-foreground mb-2">
                Teams that solved (
                {
                  selectedChallenge.solvedBy.filter((entry) => {
                    const team = teams?.find((t) => t.id === entry.team);
                    return team?.isVerified;
                  }).length
                }
                )
              </p>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {selectedChallenge.solvedBy.filter((entry) => {
                  const team = teams?.find((t) => t.id === entry.team);
                  return team?.isVerified;
                }).length > 0 ? (
                  selectedChallenge.solvedBy
                    .filter((entry) => {
                      const team = teams?.find((t) => t.id === entry.team);
                      return team?.isVerified;
                    })
                    .map((entry) => {
                      const team = teams?.find((t) => t.id === entry.team);
                      return (
                        <div
                          key={entry.team}
                          className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent"
                        >
                          <div>
                            <p className="font-medium">
                              {teamMap.get(entry.team) || entry.team}
                            </p>
                            {team && (
                              <p className="text-sm text-muted-foreground">
                                {team.currentPoints} points • Solved{" "}
                                {team.solvedDebugChallenges?.length || 0} debug
                                challenges
                              </p>
                            )}
                          </div>
                          <div className="text-right">
                            <Badge variant="secondary">
                              Score: {entry.score}
                            </Badge>
                          </div>
                        </div>
                      );
                    })
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>No teams have solved this debug challenge yet</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DebugChallengeDetailsDialog;
