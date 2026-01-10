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
}

interface TeamDetailsDialogProps {
  selectedTeam: Team | null;
  debugChallenges: DebugChallenge[];
  onClose: () => void;
}

const TeamDetailsDialog: React.FC<TeamDetailsDialogProps> = ({
  selectedTeam,
  debugChallenges,
  onClose,
}) => {
  return (
    <Dialog open={!!selectedTeam} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{selectedTeam?.name}</DialogTitle>
          <DialogDescription>
            Debug challenges solved by this team
          </DialogDescription>
        </DialogHeader>
        {selectedTeam && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Current Points
                </p>
                <p className="text-lg font-semibold">
                  {selectedTeam.currentPoints}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Total Points
                </p>
                <p className="text-lg font-semibold">
                  {selectedTeam.pointsEarned}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Debug Challenges Solved
                </p>
                <p className="text-lg font-semibold">
                  {(selectedTeam.solvedDebugChallenges || []).length}
                </p>
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-muted-foreground mb-2">
                Solved Debug Challenges (
                {(selectedTeam.solvedDebugChallenges || []).length})
              </p>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {(selectedTeam.solvedDebugChallenges || []).length > 0 ? (
                  (selectedTeam.solvedDebugChallenges || []).map((cId) => {
                    const challenge = debugChallenges?.find(
                      (c) => c.id === cId
                    );
                    const solvedEntry = challenge?.solvedBy.find(
                      (entry) => entry.team === selectedTeam.id
                    );
                    return challenge ? (
                      <div
                        key={cId}
                        className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent"
                      >
                        <div className="flex-1">
                          <p className="font-medium">{challenge.title}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {challenge.language}
                            </Badge>
                            <span className="text-sm text-muted-foreground">
                              {challenge.points} points
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge variant="default">
                            Score: {solvedEntry?.score || 0}
                          </Badge>
                        </div>
                      </div>
                    ) : (
                      <div
                        key={cId}
                        className="p-3 border rounded-lg text-muted-foreground"
                      >
                        Debug challenge not found (ID: {cId})
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>This team hasn&apos;t solved any debug challenges yet</p>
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

export default TeamDetailsDialog;
