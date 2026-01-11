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

interface TeamTableProps {
  teams: Team[];
  questions: Question[];
  onViewTeam: (team: Team) => void;
}

const TeamTable: React.FC<TeamTableProps> = ({
  teams,
  questions,
  onViewTeam,
}) => {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Team Name</TableHead>
          <TableHead>Current Points</TableHead>
          <TableHead>Total Points</TableHead>
          <TableHead>Solved Questions</TableHead>
          <TableHead>Solve Count</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {Array.isArray(teams) &&
          teams
            .filter((team) => team.isVerified)
            .map((team) => (
              <TableRow key={team.id}>
                <TableCell className="font-medium">{team.name}</TableCell>
                <TableCell>{team.currentPoints}</TableCell>
                <TableCell>{team.pointsEarned}</TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {(team.solvedQuestions || []).length > 0 ? (
                      <>
                        {(team.solvedQuestions || []).slice(0, 2).map((qId) => {
                          const question = questions?.find((q) => q.id === qId);
                          return (
                            <Badge key={qId} variant="secondary">
                              {question?.title || qId}
                            </Badge>
                          );
                        })}
                        {(team.solvedQuestions || []).length > 2 && (
                          <Badge variant="outline">
                            +{(team.solvedQuestions || []).length - 2} more
                          </Badge>
                        )}
                      </>
                    ) : (
                      <span className="text-sm text-muted-foreground">
                        None
                      </span>
                    )}
                  </div>
                </TableCell>
                <TableCell>{(team.solvedQuestions || []).length}</TableCell>
                <TableCell>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onViewTeam(team)}
                  >
                    View Details
                  </Button>
                </TableCell>
              </TableRow>
            ))}
      </TableBody>
    </Table>
  );
};

export default TeamTable;
