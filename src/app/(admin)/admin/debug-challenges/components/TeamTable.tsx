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

interface TeamTableProps {
  teams: Team[];
  debugChallenges: DebugChallenge[];
  onViewTeam: (team: Team) => void;
}

const TeamTable: React.FC<TeamTableProps> = ({
  teams,
  debugChallenges,
  onViewTeam,
}) => {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Team Name</TableHead>
          <TableHead>Current Points</TableHead>
          <TableHead>Total Points</TableHead>
          <TableHead>Solved Debug Challenges</TableHead>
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
                    {(team.solvedDebugChallenges || []).length > 0 ? (
                      <>
                        {(team.solvedDebugChallenges || [])
                          .slice(0, 2)
                          .map((cId) => {
                            const challenge = debugChallenges?.find(
                              (c) => c.id === cId
                            );
                            return (
                              <Badge key={cId} variant="secondary">
                                {challenge?.title || cId}
                              </Badge>
                            );
                          })}
                        {(team.solvedDebugChallenges || []).length > 2 && (
                          <Badge variant="outline">
                            +{(team.solvedDebugChallenges || []).length - 2}{" "}
                            more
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
                <TableCell>
                  {(team.solvedDebugChallenges || []).length}
                </TableCell>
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
