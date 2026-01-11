import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/components/ui/table";
import { Badge } from "@/src/components/ui/badge";
import { Button } from "@/src/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/src/components/ui/alert-dialog";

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

interface QuestionTableProps {
  questions: Question[];
  teams: Team[];
  teamMap: Map<string, string>;
  onViewQuestion: (question: Question) => void;
  onEditQuestion: (question: Question) => void;
  onDeleteQuestion: (id: string) => void;
}

const QuestionTable: React.FC<QuestionTableProps> = ({
  questions,
  teams,
  teamMap,
  onViewQuestion,
  onEditQuestion,
  onDeleteQuestion,
}) => {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Question</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>Points</TableHead>
          <TableHead>Resources</TableHead>
          <TableHead>Solved By Teams</TableHead>
          <TableHead>Solve Count</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {Array.isArray(questions) &&
          questions.map((question) => {
            const verifiedSolvedBy = Array.isArray(question.solvedBy)
              ? question.solvedBy.filter((teamId) => {
                  const team = Array.isArray(teams)
                    ? teams.find((t) => t.id === teamId)
                    : undefined;
                  return team?.isVerified;
                })
              : [];
            return (
              <TableRow key={question.id}>
                <TableCell className="font-medium">{question.title}</TableCell>
                <TableCell>
                  <Badge variant="outline">{question.category}</Badge>
                </TableCell>
                <TableCell>{question.points}</TableCell>
                <TableCell>
                  {Array.isArray(question.resources) &&
                  question.resources.length > 0 ? (
                    <Badge variant="secondary">
                      {question.resources.length} resource
                      {question.resources.length !== 1 ? "s" : ""}
                    </Badge>
                  ) : (
                    <span className="text-sm text-muted-foreground">None</span>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {Array.isArray(verifiedSolvedBy) &&
                    verifiedSolvedBy.length > 0 ? (
                      verifiedSolvedBy.slice(0, 2).map((teamId) => (
                        <Badge key={teamId} variant="secondary">
                          {teamMap.get(teamId) || teamId}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-sm text-muted-foreground">
                        None
                      </span>
                    )}
                    {verifiedSolvedBy.length > 2 && (
                      <Badge variant="outline">
                        +{verifiedSolvedBy.length - 2} more
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>{verifiedSolvedBy.length}</TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onViewQuestion(question)}
                    >
                      View
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onEditQuestion(question)}
                    >
                      Edit
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" size="sm">
                          Delete
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Question</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete &quot;
                            {question.title}
                            &quot;? This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => onDeleteQuestion(question.id)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
      </TableBody>
    </Table>
  );
};

export default QuestionTable;
