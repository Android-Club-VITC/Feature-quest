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
  isVerified?: boolean;
}

interface QuestionDetailsDialogProps {
  selectedQuestion: Question | null;
  teams: Team[];
  teamMap: Map<string, string>;
  onClose: () => void;
}

const QuestionDetailsDialog: React.FC<QuestionDetailsDialogProps> = ({
  selectedQuestion,
  teams,
  teamMap,
  onClose,
}) => {
  return (
    <Dialog open={!!selectedQuestion} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{selectedQuestion?.title}</DialogTitle>
          <DialogDescription>Teams that solved this question</DialogDescription>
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
              {selectedQuestion.objective && (
                <div className="col-span-2">
                  <p className="text-sm font-medium text-muted-foreground">
                    Objective
                  </p>
                  <p className="text-sm">{selectedQuestion.objective}</p>
                </div>
              )}
              {selectedQuestion.notes && (
                <div className="col-span-2">
                  <p className="text-sm font-medium text-muted-foreground">
                    Notes
                  </p>
                  <p className="text-sm">{selectedQuestion.notes}</p>
                </div>
              )}
              {selectedQuestion.hints && selectedQuestion.hints.length > 0 && (
                <div className="col-span-2">
                  <p className="text-sm font-medium text-muted-foreground">
                    Hints
                  </p>
                  <div className="space-y-1">
                    {selectedQuestion.hints.map((hint, index) => (
                      <p key={index} className="text-sm">
                        {index + 1}. {hint}
                      </p>
                    ))}
                  </div>
                </div>
              )}
              {selectedQuestion.resources &&
                selectedQuestion.resources.length > 0 && (
                  <div className="col-span-2">
                    <p className="text-sm font-medium text-muted-foreground">
                      Resources
                    </p>
                    <div className="space-y-1">
                      {selectedQuestion.resources.map((resource, index) => {
                        const displayText =
                          resource.length > 50
                            ? `${resource.substring(0, 47)}...`
                            : resource;
                        return (
                          <a
                            key={index}
                            href={resource}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:text-blue-800 underline block break-all"
                            title={resource}
                          >
                            {displayText}
                          </a>
                        );
                      })}
                    </div>
                  </div>
                )}
            </div>

            <div>
              <p className="text-sm font-medium text-muted-foreground mb-2">
                Teams that solved (
                {
                  selectedQuestion.solvedBy.filter((teamId) => {
                    const team = teams?.find((t) => t.id === teamId);
                    return team?.isVerified;
                  }).length
                }
                )
              </p>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {selectedQuestion.solvedBy.filter((teamId) => {
                  const team = teams?.find((t) => t.id === teamId);
                  return team?.isVerified;
                }).length > 0 ? (
                  selectedQuestion.solvedBy
                    .filter((teamId) => {
                      const team = teams?.find((t) => t.id === teamId);
                      return team?.isVerified;
                    })
                    .map((teamId) => {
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
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default QuestionDetailsDialog;
