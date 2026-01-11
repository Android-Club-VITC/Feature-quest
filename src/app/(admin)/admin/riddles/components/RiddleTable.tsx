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

interface Riddle {
  id: string;
  name: string;
  description: string;
  points: string[];
  resources: string;
  answer: string;
  solvedBy: string[];
}

interface RiddleTableProps {
  riddles: Riddle[];
  teamMap: Map<string, string>;
  onEdit: (riddle: Riddle) => void;
  onDelete: (id: string) => void;
  onViewDetails: (riddle: Riddle) => void;
}

const RiddleTable: React.FC<RiddleTableProps> = ({
  riddles,
  teamMap,
  onEdit,
  onDelete,
  onViewDetails,
}) => {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Riddle</TableHead>
          <TableHead>Points</TableHead>
          <TableHead>Resources</TableHead>
          <TableHead>Solved By Teams</TableHead>
          <TableHead>Solve Count</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {Array.isArray(riddles) &&
          riddles.map((riddle) => (
            <TableRow key={riddle.id}>
              <TableCell className="font-medium">{riddle.name}</TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">
                  {Array.isArray(riddle.points) && riddle.points.length > 0 ? (
                    riddle.points.slice(0, 2).map((point, index) => (
                      <Badge key={index} variant="outline">
                        {point}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-muted-foreground">None</span>
                  )}
                  {Array.isArray(riddle.points) && riddle.points.length > 2 && (
                    <Badge variant="outline">
                      +{riddle.points.length - 2} more
                    </Badge>
                  )}
                </div>
              </TableCell>
              <TableCell>
                {riddle.resources ? (
                  <Badge variant="secondary">Available</Badge>
                ) : (
                  <span className="text-sm text-muted-foreground">None</span>
                )}
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">
                  {Array.isArray(riddle.solvedBy) &&
                  riddle.solvedBy.length > 0 ? (
                    riddle.solvedBy.slice(0, 2).map((teamId) => (
                      <Badge key={teamId} variant="secondary">
                        {teamMap.get(teamId) || teamId}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-muted-foreground">None</span>
                  )}
                  {Array.isArray(riddle.solvedBy) &&
                    riddle.solvedBy.length > 2 && (
                      <Badge variant="outline">
                        +{riddle.solvedBy.length - 2} more
                      </Badge>
                    )}
                </div>
              </TableCell>
              <TableCell>
                {Array.isArray(riddle.solvedBy) ? riddle.solvedBy.length : 0}
              </TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onViewDetails(riddle)}
                  >
                    View
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onEdit(riddle)}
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
                        <AlertDialogTitle>Delete Riddle</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete &quot;{riddle.name}
                          &quot;? This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => onDelete(riddle.id)}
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
          ))}
      </TableBody>
    </Table>
  );
};

export default RiddleTable;
