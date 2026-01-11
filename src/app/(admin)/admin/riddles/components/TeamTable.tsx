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
  isVerified?: boolean;
}

interface TeamTableProps {
  teams: Team[];
  onViewRiddles: (team: Team) => void;
}

const TeamTable: React.FC<TeamTableProps> = ({ teams, onViewRiddles }) => {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Team Name</TableHead>
          <TableHead>Current Points</TableHead>
          <TableHead>Total Points</TableHead>
          <TableHead>Solved Riddles</TableHead>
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
                    {(team.solvedRiddles || []).length > 0 ? (
                      <>
                        {(team.solvedRiddles || []).slice(0, 2).map((rId) => (
                          <Badge key={rId} variant="secondary">
                            {rId}
                          </Badge>
                        ))}
                        {(team.solvedRiddles || []).length > 2 && (
                          <Badge variant="outline">
                            +{(team.solvedRiddles || []).length - 2} more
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
                <TableCell>{(team.solvedRiddles || []).length}</TableCell>
                <TableCell>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onViewRiddles(team)}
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
