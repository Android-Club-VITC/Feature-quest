import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import { Textarea } from "@/src/components/ui/textarea";
import { Button } from "@/src/components/ui/button";

interface CreateEditRiddleDialogProps {
  isOpen: boolean;
  isEditMode: boolean;
  riddle: {
    name: string;
    description: string;
    points: string;
    resources: string;
    answer: string;
  };
  setRiddle: React.Dispatch<
    React.SetStateAction<{
      name: string;
      description: string;
      points: string;
      resources: string;
      answer: string;
    }>
  >;
  onSubmit: () => void;
  isLoading: boolean;
  onClose: () => void;
}

const CreateEditRiddleDialog: React.FC<CreateEditRiddleDialogProps> = ({
  isOpen,
  isEditMode,
  riddle,
  setRiddle,
  onSubmit,
  isLoading,
  onClose,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditMode ? "Edit Riddle" : "Create New Riddle"}
          </DialogTitle>
          <DialogDescription>
            {isEditMode
              ? "Modify the riddle details."
              : "Add a new riddle for teams to solve."}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              Name
            </Label>
            <Input
              id="name"
              value={riddle.name}
              onChange={(e) =>
                setRiddle((prev) => ({
                  ...prev,
                  name: e.target.value,
                }))
              }
              className="col-span-3"
              placeholder="Riddle name"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="description" className="text-right">
              Description
            </Label>
            <Textarea
              id="description"
              value={riddle.description}
              onChange={(e) =>
                setRiddle((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              className="col-span-3"
              placeholder="Riddle description"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="points" className="text-right">
              Points
            </Label>
            <Input
              id="points"
              type="number"
              min="0"
              value={riddle.points}
              onChange={(e) =>
                setRiddle((prev) => ({
                  ...prev,
                  points: e.target.value,
                }))
              }
              className="col-span-3"
              placeholder="Points value (e.g., 50)"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="resources" className="text-right">
              Resources
            </Label>
            <Input
              id="resources"
              value={riddle.resources}
              onChange={(e) =>
                setRiddle((prev) => ({
                  ...prev,
                  resources: e.target.value,
                }))
              }
              className="col-span-3"
              placeholder="Resource link or description"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="answer" className="text-right">
              Answer
            </Label>
            <Input
              id="answer"
              value={riddle.answer}
              onChange={(e) =>
                setRiddle((prev) => ({
                  ...prev,
                  answer: e.target.value,
                }))
              }
              className="col-span-3"
              placeholder="Correct answer"
            />
          </div>
        </div>
        <DialogFooter>
          <Button type="submit" onClick={onSubmit} disabled={isLoading}>
            {isEditMode
              ? isLoading
                ? "Updating..."
                : "Update Riddle"
              : isLoading
              ? "Creating..."
              : "Create Riddle"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CreateEditRiddleDialog;
