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

interface DebugChallengeTableProps {
  debugChallenges: DebugChallenge[];
  teams: Team[];
  teamMap: Map<string, string>;
  onViewChallenge: (challenge: DebugChallenge) => void;
  onEditChallenge: (challenge: DebugChallenge) => void;
  onDeleteChallenge: (id: string) => void;
}

const DebugChallengeTable: React.FC<DebugChallengeTableProps> = ({
  debugChallenges,
  teams,
  teamMap,
  onViewChallenge,
  onEditChallenge,
  onDeleteChallenge,
}) => {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Challenge</TableHead>
          <TableHead>Language</TableHead>
          <TableHead>Points</TableHead>
          <TableHead>Solved By Teams</TableHead>
          <TableHead>Solve Count</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {Array.isArray(debugChallenges) &&
          debugChallenges.map((challenge) => {
            const verifiedSolvedBy = Array.isArray(challenge.solvedBy)
              ? challenge.solvedBy.filter((entry) => {
                  const team = Array.isArray(teams)
                    ? teams.find((t) => t.id === entry.team)
                    : undefined;
                  return team?.isVerified;
                })
              : [];
            return (
              <TableRow key={challenge.id}>
                <TableCell className="font-medium">{challenge.title}</TableCell>
                <TableCell>
                  <Badge variant="outline">{challenge.language}</Badge>
                </TableCell>
                <TableCell>{challenge.points}</TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {Array.isArray(verifiedSolvedBy) &&
                    verifiedSolvedBy.length > 0 ? (
                      verifiedSolvedBy.slice(0, 2).map((entry) => (
                        <Badge key={entry.team} variant="secondary">
                          {teamMap.get(entry.team) || entry.team} ({entry.score}
                          )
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
                      onClick={() => onViewChallenge(challenge)}
                    >
                      View
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onEditChallenge(challenge)}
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
                          <AlertDialogTitle>
                            Delete Debug Challenge
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete &quot;
                            {challenge.title}
                            &quot;? This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => onDeleteChallenge(challenge.id)}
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

export default DebugChallengeTable;
