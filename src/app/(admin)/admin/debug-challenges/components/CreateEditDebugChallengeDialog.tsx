import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/src/components/ui/dialog";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import { Textarea } from "@/src/components/ui/textarea";
import { Button } from "@/src/components/ui/button";

interface CreateEditDebugChallengeDialogProps {
  isOpen: boolean;
  isEditMode: boolean;
  newChallenge: {
    id: string;
    title: string;
    language: string;
    description: string;
    debugCode: string;
    sampleInput: string;
    sampleOutput: string;
    points: string;
  };
  setNewChallenge: React.Dispatch<
    React.SetStateAction<{
      id: string;
      title: string;
      language: string;
      description: string;
      debugCode: string;
      sampleInput: string;
      sampleOutput: string;
      points: string;
    }>
  >;
  onCreate: () => void;
  onEdit: () => void;
  isCreating: boolean;
  isUpdating: boolean;
  onOpenChange: (open: boolean) => void;
}

const CreateEditDebugChallengeDialog: React.FC<
  CreateEditDebugChallengeDialogProps
> = ({
  isOpen,
  isEditMode,
  newChallenge,
  setNewChallenge,
  onCreate,
  onEdit,
  isCreating,
  isUpdating,
  onOpenChange,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button>Create Debug Challenge</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditMode ? "Edit Debug Challenge" : "Create New Debug Challenge"}
          </DialogTitle>
          <DialogDescription>
            {isEditMode
              ? "Modify the debug challenge details."
              : "Add a new debug challenge for teams to solve."}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="id" className="text-right">
              ID
            </Label>
            <Input
              id="id"
              value={newChallenge.id}
              onChange={(e) =>
                setNewChallenge((prev) => ({
                  ...prev,
                  id: e.target.value,
                }))
              }
              className="col-span-3"
              placeholder="Unique challenge ID"
              disabled={isEditMode}
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="title" className="text-right">
              Title
            </Label>
            <Input
              id="title"
              value={newChallenge.title}
              onChange={(e) =>
                setNewChallenge((prev) => ({
                  ...prev,
                  title: e.target.value,
                }))
              }
              className="col-span-3"
              placeholder="Challenge title"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="language" className="text-right">
              Language
            </Label>
            <Input
              id="language"
              value={newChallenge.language}
              onChange={(e) =>
                setNewChallenge((prev) => ({
                  ...prev,
                  language: e.target.value,
                }))
              }
              className="col-span-3"
              placeholder="e.g., python, javascript"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="description" className="text-right">
              Description
            </Label>
            <Textarea
              id="description"
              value={newChallenge.description}
              onChange={(e) =>
                setNewChallenge((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              className="col-span-3"
              placeholder="Challenge description"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="debugCode" className="text-right">
              Debug Code
            </Label>
            <Textarea
              id="debugCode"
              value={newChallenge.debugCode}
              onChange={(e) =>
                setNewChallenge((prev) => ({
                  ...prev,
                  debugCode: e.target.value,
                }))
              }
              className="col-span-3"
              placeholder="Code with bug to debug"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="sampleInput" className="text-right">
              Sample Input
            </Label>
            <Textarea
              id="sampleInput"
              value={newChallenge.sampleInput}
              onChange={(e) =>
                setNewChallenge((prev) => ({
                  ...prev,
                  sampleInput: e.target.value,
                }))
              }
              className="col-span-3"
              placeholder="Sample input for the code"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="sampleOutput" className="text-right">
              Sample Output
            </Label>
            <Textarea
              id="sampleOutput"
              value={newChallenge.sampleOutput}
              onChange={(e) =>
                setNewChallenge((prev) => ({
                  ...prev,
                  sampleOutput: e.target.value,
                }))
              }
              className="col-span-3"
              placeholder="Expected output"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="points" className="text-right">
              Points
            </Label>
            <Input
              id="points"
              type="number"
              value={newChallenge.points}
              onChange={(e) =>
                setNewChallenge((prev) => ({
                  ...prev,
                  points: e.target.value,
                }))
              }
              className="col-span-3"
              placeholder="100"
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            type="submit"
            onClick={isEditMode ? onEdit : onCreate}
            disabled={isEditMode ? isUpdating : isCreating}
          >
            {isEditMode
              ? isUpdating
                ? "Updating..."
                : "Update Challenge"
              : isCreating
              ? "Creating..."
              : "Create Challenge"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CreateEditDebugChallengeDialog;
