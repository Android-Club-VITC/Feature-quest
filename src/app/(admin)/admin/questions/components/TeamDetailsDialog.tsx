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

interface Question {
  id: string;
  title: string;
  description: string;
  objective?: string;
  notes?: string;
  hints?: string[];
  points: number;
  category: string;
  flag: string;
  resources: string[];
  solvedBy: string[];
}

interface Team {
  id: string;
  name: string;
  solvedQuestions: string[];
  pointsEarned: number;
  currentPoints: number;
}

interface TeamDetailsDialogProps {
  selectedTeam: Team | null;
  questions: Question[];
  onClose: () => void;
}

const TeamDetailsDialog: React.FC<TeamDetailsDialogProps> = ({
  selectedTeam,
  questions,
  onClose,
}) => {
  return (
    <Dialog open={!!selectedTeam} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{selectedTeam?.name}</DialogTitle>
          <DialogDescription>Questions solved by this team</DialogDescription>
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
                  Questions Solved
                </p>
                <p className="text-lg font-semibold">
                  {(selectedTeam.solvedQuestions || []).length}
                </p>
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-muted-foreground mb-2">
                Solved Questions ({(selectedTeam.solvedQuestions || []).length})
              </p>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {(selectedTeam.solvedQuestions || []).length > 0 ? (
                  (selectedTeam.solvedQuestions || []).map((qId) => {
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
                  })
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
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default TeamDetailsDialog;
