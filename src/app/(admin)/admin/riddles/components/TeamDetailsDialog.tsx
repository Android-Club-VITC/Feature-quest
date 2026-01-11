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

interface Riddle {
  id: string;
  name: string;
  description: string;
  points: string[];
  resources: string;
  answer: string;
  solvedBy: string[];
}

interface Team {
  id: string;
  name: string;
  solvedRiddles: string[];
  pointsEarned: number;
  currentPoints: number;
}

interface TeamDetailsDialogProps {
  team: Team | null;
  riddles: Riddle[];
  onClose: () => void;
}

const TeamDetailsDialog: React.FC<TeamDetailsDialogProps> = ({
  team,
  riddles,
  onClose,
}) => {
  return (
    <Dialog open={!!team} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{team?.name}</DialogTitle>
          <DialogDescription>Riddles solved by this team</DialogDescription>
        </DialogHeader>
        {team && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Current Points
                </p>
                <p className="text-lg font-semibold">{team.currentPoints}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Total Points
                </p>
                <p className="text-lg font-semibold">{team.pointsEarned}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Riddles Solved
                </p>
                <p className="text-lg font-semibold">
                  {(team.solvedRiddles || []).length}
                </p>
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-muted-foreground mb-2">
                Solved Riddles ({(team.solvedRiddles || []).length})
              </p>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {(team.solvedRiddles || []).length > 0 ? (
                  (team.solvedRiddles || []).map((rId) => {
                    const riddle = riddles?.find((r) => r.id === rId);
                    return riddle ? (
                      <div
                        key={rId}
                        className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent"
                      >
                        <div className="flex-1">
                          <p className="font-medium">{riddle.name}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <div className="flex flex-wrap gap-1">
                              {riddle.points.slice(0, 2).map((point, index) => (
                                <Badge
                                  key={index}
                                  variant="outline"
                                  className="text-xs"
                                >
                                  {point}
                                </Badge>
                              ))}
                              {riddle.points.length > 2 && (
                                <Badge variant="outline" className="text-xs">
                                  +{riddle.points.length - 2} more
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        <Badge variant="default">Solved</Badge>
                      </div>
                    ) : (
                      <div
                        key={rId}
                        className="p-3 border rounded-lg text-muted-foreground"
                      >
                        Riddle not found (ID: {rId})
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>This team hasn&apos;t solved any riddles yet</p>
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
