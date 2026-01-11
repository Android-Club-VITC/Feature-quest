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
  points: number;
  resources?: string;
  answer: string;
  solvedBy: string[];
}

interface Team {
  id: string;
  name: string;
  solvedRiddles: string[];
  pointsEarned: number;
  currentPoints: number;
  isVerified?: boolean;
}

interface RiddleDetailsDialogProps {
  riddle: Riddle | null;
  teamMap: Map<string, string>;
  onClose: () => void;
}

const RiddleDetailsDialog: React.FC<RiddleDetailsDialogProps> = ({
  riddle,
  teamMap,
  onClose,
}) => {
  return (
    <Dialog open={!!riddle} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{riddle?.name}</DialogTitle>
          <DialogDescription>Teams that solved this riddle</DialogDescription>
        </DialogHeader>
        {riddle && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <p className="text-sm font-medium text-muted-foreground">
                  Description
                </p>
                <p className="text-sm">{riddle.description}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Points
                </p>
                <Badge variant="outline">{riddle.points}</Badge>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Resources
                </p>
                {riddle.resources ? (
                  <a
                    href={riddle.resources}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:text-blue-800 underline truncate block max-w-xs"
                    title={riddle.resources}
                  >
                    {riddle.resources.length > 15
                      ? riddle.resources.substring(0, 5) +
                        "..." +
                        riddle.resources.substring(riddle.resources.length - 5)
                      : riddle.resources}
                  </a>
                ) : (
                  <p className="text-sm text-muted-foreground">None</p>
                )}
              </div>
              <div className="col-span-2">
                <p className="text-sm font-medium text-muted-foreground">
                  Answer
                </p>
                <p className="text-sm font-mono bg-muted p-2 rounded">
                  {riddle.answer}
                </p>
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-muted-foreground mb-2">
                Teams that solved ({riddle.solvedBy.length})
              </p>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {riddle.solvedBy.length > 0 ? (
                  riddle.solvedBy.map((teamId) => (
                    <div
                      key={teamId}
                      className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent"
                    >
                      <div>
                        <p className="font-medium">
                          {teamMap.get(teamId) || teamId}
                        </p>
                      </div>
                      <Badge variant="secondary">Solved</Badge>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>No teams have solved this riddle yet</p>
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

export default RiddleDetailsDialog;
