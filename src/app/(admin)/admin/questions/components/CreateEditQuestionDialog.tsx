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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/components/ui/select";
import { Button } from "@/src/components/ui/button";

interface CreateEditQuestionDialogProps {
  isOpen: boolean;
  isEditMode: boolean;
  newQuestion: {
    title: string;
    description: string;
    objective: string;
    notes: string;
    hints: string;
    points: string;
    category: string;
    flag: string;
    resources: string;
  };
  setNewQuestion: React.Dispatch<
    React.SetStateAction<{
      title: string;
      description: string;
      objective: string;
      notes: string;
      hints: string;
      points: string;
      category: string;
      flag: string;
      resources: string;
    }>
  >;
  onCreate: () => void;
  onEdit: () => void;
  isCreating: boolean;
  isUpdating: boolean;
  onOpenChange: (open: boolean) => void;
}

const CreateEditQuestionDialog: React.FC<CreateEditQuestionDialogProps> = ({
  isOpen,
  isEditMode,
  newQuestion,
  setNewQuestion,
  onCreate,
  onEdit,
  isCreating,
  isUpdating,
  onOpenChange,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button>Create Question</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditMode ? "Edit Question" : "Create New Question"}
          </DialogTitle>
          <DialogDescription>
            {isEditMode
              ? "Modify the CTF challenge details."
              : "Add a new CTF challenge for teams to solve."}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="title" className="text-right">
              Title
            </Label>
            <Input
              id="title"
              value={newQuestion.title}
              onChange={(e) =>
                setNewQuestion((prev) => ({
                  ...prev,
                  title: e.target.value,
                }))
              }
              className="col-span-3"
              placeholder="Question title"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="description" className="text-right">
              Description
            </Label>
            <Textarea
              id="description"
              value={newQuestion.description}
              onChange={(e) =>
                setNewQuestion((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              className="col-span-3"
              placeholder="Question description"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="objective" className="text-right">
              Objective
            </Label>
            <Textarea
              id="objective"
              value={newQuestion.objective}
              onChange={(e) =>
                setNewQuestion((prev) => ({
                  ...prev,
                  objective: e.target.value,
                }))
              }
              className="col-span-3"
              placeholder="Question objective"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="notes" className="text-right">
              Notes
            </Label>
            <Textarea
              id="notes"
              value={newQuestion.notes}
              onChange={(e) =>
                setNewQuestion((prev) => ({
                  ...prev,
                  notes: e.target.value,
                }))
              }
              className="col-span-3"
              placeholder="Additional notes"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="hints" className="text-right">
              Hints
            </Label>
            <Textarea
              id="hints"
              value={newQuestion.hints}
              onChange={(e) =>
                setNewQuestion((prev) => ({
                  ...prev,
                  hints: e.target.value,
                }))
              }
              className="col-span-3"
              placeholder="Hints (one per line)"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="points" className="text-right">
              Points
            </Label>
            <Input
              id="points"
              type="number"
              value={newQuestion.points}
              onChange={(e) =>
                setNewQuestion((prev) => ({
                  ...prev,
                  points: e.target.value,
                }))
              }
              className="col-span-3"
              placeholder="100"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="category" className="text-right">
              Category
            </Label>
            <Select
              value={newQuestion.category}
              onValueChange={(value) =>
                setNewQuestion((prev) => ({ ...prev, category: value }))
              }
            >
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Cryptography">Cryptography</SelectItem>
                <SelectItem value="Web Security">Web Security</SelectItem>
                <SelectItem value="Forensics">Forensics</SelectItem>
                <SelectItem value="Reverse Engineering">
                  Reverse Engineering
                </SelectItem>
                <SelectItem value="Binary Exploitation">
                  Binary Exploitation
                </SelectItem>
                <SelectItem value="Miscellaneous">Miscellaneous</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="flag" className="text-right">
              Flag
            </Label>
            <Input
              id="flag"
              value={newQuestion.flag}
              onChange={(e) =>
                setNewQuestion((prev) => ({
                  ...prev,
                  flag: e.target.value,
                }))
              }
              className="col-span-3"
              placeholder="CTF{correct_flag_here}"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="resources" className="text-right">
              Resources
            </Label>
            <Textarea
              id="resources"
              value={newQuestion.resources}
              onChange={(e) =>
                setNewQuestion((prev) => ({
                  ...prev,
                  resources: e.target.value,
                }))
              }
              className="col-span-3"
              placeholder="Enter resource links (one per line)&#10;https://example.com/file.xlsx&#10;https://example.com/guide.pdf"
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
                : "Update Question"
              : isCreating
              ? "Creating..."
              : "Create Question"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CreateEditQuestionDialog;
