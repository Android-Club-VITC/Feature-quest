"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { User } from "better-auth";
import { fetchUserTeam } from "@/src/services/FetchUserTeam";
import { PageLayout } from "./layout/PageLayout";
import { TokenIcon } from "./TokenIcon";
import { useState } from "react";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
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
} from "./ui/alert-dialog";
import { toast } from "sonner";
import { Separator } from "./ui/separator";

interface Question {
  id: string;
  title: string;
  description: string;
  objective?: string;
  notes?: string;
  hints: string[];
  points: number;
  category: string;
  resources: string[];
  solved: boolean;
}

interface Riddle {
  id: string;
  name: string;
  description: string;
  points: number;
  resources?: string;
  solved: boolean;
}

interface DebugChallenge {
  _id: string;
  title: string;
  language: string;
  description: string;
  debugCode: string;
  sampleInput: string;
  sampleOutput: string;
  points: number;
  solvedBy: { team: string; score: number }[];
}

interface TeamFeature {
  id: string;
  feature: string;
  type: "advanced" | "normal";
  initialPrice: number;
  biddedPrice?: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

const ProfilePage = ({ user }: { user: User }) => {
  const { data: team, isLoading } = useQuery({
    queryKey: ["userTeam", user.email],
    queryFn: fetchUserTeam,
  });

  const { data: questions = [] } = useQuery({
    queryKey: ["questions"],
    queryFn: async () => {
      const response = await fetch("/api/questions");
      if (!response.ok) throw new Error("Failed to fetch questions");
      const data = await response.json();
      return data.questions || [];
    },
    enabled: !!team,
  });

  const { data: riddles = [] } = useQuery({
    queryKey: ["riddles"],
    queryFn: async () => {
      const response = await fetch("/api/riddles");
      if (!response.ok) throw new Error("Failed to fetch riddles");
      const data = await response.json();
      return data.riddles || [];
    },
    enabled: !!team,
  });

  const { data: debugChallenges = [] } = useQuery({
    queryKey: ["debug-challenges"],
    queryFn: async () => {
      const response = await fetch("/api/debug-challenges");
      if (!response.ok) throw new Error("Failed to fetch debug challenges");
      const data = await response.json();
      return data.debugChallenges || [];
    },
    enabled: !!team,
  });

  const queryClient = useQueryClient();

  // States for dialogs
  const [createTeamName, setCreateTeamName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isJoinDialogOpen, setIsJoinDialogOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  // Handlers
  const handleCreateTeam = async () => {
    if (!createTeamName.trim()) return;

    setIsCreating(true);
    try {
      const response = await fetch("/api/teams/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name: createTeamName.trim() }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success("Team created successfully!");
        setIsCreateDialogOpen(false);
        setCreateTeamName("");
        queryClient.invalidateQueries({ queryKey: ["userTeam", user.email] });
      } else {
        toast.error(data.error || "Failed to create team");
      }
    } catch (error) {
      console.error("Error creating team:", error);
      toast.error("Failed to create team");
    } finally {
      setIsCreating(false);
    }
  };

  const handleJoinTeam = async () => {
    if (!joinCode.trim()) return;

    setIsJoining(true);
    try {
      const response = await fetch("/api/teams/join", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ joinCode: joinCode.trim() }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success("Successfully joined team!");
        setIsJoinDialogOpen(false);
        setJoinCode("");
        queryClient.invalidateQueries({ queryKey: ["userTeam", user.email] });
      } else {
        toast.error(data.error || "Failed to join team");
      }
    } catch (error) {
      console.error("Error joining team:", error);
      toast.error("Failed to join team");
    } finally {
      setIsJoining(false);
    }
  };

  const handleLeaveTeam = async () => {
    setIsLeaving(true);
    try {
      const response = await fetch("/api/teams/leave", {
        method: "POST",
      });

      const data = await response.json();

      if (response.ok) {
        toast.success("Successfully left team!");
        queryClient.invalidateQueries({ queryKey: ["userTeam", user.email] });
      } else {
        toast.error(data.error || "Failed to leave team");
      }
    } catch (error) {
      console.error("Error leaving team:", error);
      toast.error("Failed to leave team");
    } finally {
      setIsLeaving(false);
    }
  };

  const handleDeleteTeam = async () => {
    setIsLeaving(true);
    try {
      const response = await fetch("/api/teams/delete", {
        method: "POST",
      });

      const data = await response.json();

      if (response.ok) {
        toast.success("Team deleted successfully!");
        queryClient.invalidateQueries({ queryKey: ["userTeam", user.email] });
      } else {
        toast.error(data.error || "Failed to delete team");
      }
    } catch (error) {
      console.error("Error deleting team:", error);
      toast.error("Failed to delete team");
    } finally {
      setIsLeaving(false);
    }
  };

  const { data: teamFeatures } = useQuery<{ features: TeamFeature[] }>({
    queryKey: ["team-features"],
    queryFn: async () => {
      const response = await fetch("/api/features/my-team");
      if (!response.ok) {
        throw new Error("Failed to fetch team features");
      }
      return response.json();
    },
    enabled: !!team,
  });

  const purchasedFeatures = teamFeatures?.features || [];

  if (isLoading) {
    return (
      <PageLayout watermark="PROFILE" sectionIndex="04">
        <div className="flex items-center justify-center py-20">
          <div className="text-muted-foreground">Loading profile...</div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout watermark="PROFILE" sectionIndex="04">
      <div className="space-y-10">
        {/* ================= TEAM IDENTITY ================= */}
        <div className="data-slab relative overflow-hidden">
          <div className="absolute -right-6 -top-6 opacity-10">
            <TokenIcon size={180} />
          </div>

          <div className="system-label mb-3">TEAM IDENTITY</div>

          <h1 className="text-4xl md:text-5xl font-bold uppercase tracking-tight mb-8">
            {team?.name || "NO TEAM"}
          </h1>

          {team ? (
            <div className="grid grid-cols-2 border-brutal bg-background">
              <div className="p-6 border-r-brutal">
                <div className="system-label mb-2">CURRENT BALANCE</div>
                <div className="font-mono text-5xl font-bold text-primary">
                  {team.currentPoints ?? 0}
                </div>
              </div>

              <div className="p-6">
                <div className="system-label mb-2">TOTAL EARNED</div>
                <div className="font-mono text-5xl font-bold text-tertiary">
                  {team.pointsEarned ?? 0}
                </div>
              </div>
            </div>
          ) : (
            <div className="border-brutal bg-background p-6">
              <div className="system-label mb-4">GET STARTED</div>
              <p className="text-muted-foreground mb-6">
                Join or create a team to start competing and earning points.
              </p>
              <div className="flex gap-4">
                <Dialog
                  open={isCreateDialogOpen}
                  onOpenChange={setIsCreateDialogOpen}
                >
                  <DialogTrigger asChild>
                    <Button className="border-brutal">Create Team</Button>
                  </DialogTrigger>
                  <DialogContent className="border-brutal">
                    <DialogHeader>
                      <DialogTitle className="font-mono uppercase">
                        Create Team
                      </DialogTitle>
                      <DialogDescription>
                        Create a new team to collaborate with others.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label
                          htmlFor="team-name"
                          className="font-mono uppercase text-sm"
                        >
                          Team Name
                        </Label>
                        <Input
                          id="team-name"
                          value={createTeamName}
                          onChange={(e) => setCreateTeamName(e.target.value)}
                          placeholder="Enter team name"
                          className="border-brutal"
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button
                        onClick={handleCreateTeam}
                        disabled={isCreating || !createTeamName.trim()}
                        className="border-brutal"
                      >
                        {isCreating ? "Creating..." : "Create Team"}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                <Dialog
                  open={isJoinDialogOpen}
                  onOpenChange={setIsJoinDialogOpen}
                >
                  <DialogTrigger asChild>
                    <Button variant="outline" className="border-brutal">
                      Join Team
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="border-brutal">
                    <DialogHeader>
                      <DialogTitle className="font-mono uppercase">
                        Join Team
                      </DialogTitle>
                      <DialogDescription>
                        Enter the join code provided by your team leader.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label
                          htmlFor="join-code"
                          className="font-mono uppercase text-sm"
                        >
                          Join Code
                        </Label>
                        <Input
                          id="join-code"
                          value={joinCode}
                          onChange={(e) => setJoinCode(e.target.value)}
                          placeholder="Enter join code"
                          className="border-brutal"
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button
                        onClick={handleJoinTeam}
                        disabled={isJoining || !joinCode.trim()}
                        className="border-brutal"
                      >
                        {isJoining ? "Joining..." : "Join Team"}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          )}
        </div>

        {team && (
          <>
            {/* ================= TEAM DETAILS ================= */}
            <div className="data-slab">
              <div className="system-label mb-3">TEAM DETAILS</div>

              <div className="border-brutal bg-background p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-2xl font-bold uppercase">
                      {team.name}
                    </h3>
                    <div className="flex items-center gap-4 mt-2">
                      <Badge
                        variant={team.isVerified ? "default" : "secondary"}
                        className="border-brutal"
                      >
                        {team.isVerified ? "VERIFIED" : "UNVERIFIED"}
                      </Badge>
                      <span className="font-mono text-sm">
                        {team.members?.length || 0} MEMBERS
                      </span>
                    </div>
                  </div>
                  {team.isTeamLead && (
                    <div className="text-right">
                      <div className="system-label mb-1">JOIN CODE</div>
                      <div className="font-mono text-2xl font-bold bg-secondary px-3 py-1 border-brutal">
                        {team.joinCode}
                      </div>
                      {team.isVerified && (
                        <p className="text-xs text-muted-foreground mt-2">
                          Team locked - no new members
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <Separator className="my-6" />

                <div>
                  <div className="system-label mb-4">TEAM MEMBERS</div>
                  <div className="space-y-3">
                    {team.members && team.members.length > 0 ? (
                      team.members.map((member) => (
                        <div
                          key={member.id}
                          className="flex items-center justify-between p-4 border-brutal bg-secondary/20"
                        >
                          <div>
                            <p className="font-mono font-semibold">
                              {member.name}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {member.email}
                            </p>
                          </div>
                          {member.id === team.teamleadId && (
                            <Badge variant="outline" className="border-brutal">
                              TEAM LEAD
                            </Badge>
                          )}
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        No members found
                      </p>
                    )}
                  </div>
                </div>

                <Separator className="my-6" />

                <div className="flex gap-4">
                  {team.isVerified ? (
                    <p className="text-sm text-muted-foreground">
                      This team is verified. Team changes are locked. Contact an
                      administrator for modifications.
                    </p>
                  ) : (
                    <>
                      {team.isTeamLead ? (
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="destructive"
                              className="border-brutal bg-red-600 hover:bg-red-700"
                            >
                              Delete Team
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="border-brutal">
                            <AlertDialogHeader>
                              <AlertDialogTitle className="font-mono uppercase">
                                Delete Team
                              </AlertDialogTitle>
                              <AlertDialogDescription>
                                This will permanently delete the team and remove
                                all members. This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel className="border-brutal">
                                Cancel
                              </AlertDialogCancel>
                              <AlertDialogAction
                                onClick={handleDeleteTeam}
                                className="border-brutal bg-destructive text-destructive-foreground"
                              >
                                Delete Team
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      ) : (
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="outline" className="border-brutal">
                              Leave Team
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="border-brutal">
                            <AlertDialogHeader>
                              <AlertDialogTitle className="font-mono uppercase">
                                Leave Team
                              </AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to leave this team? You
                                will lose access to team features and points.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel className="border-brutal">
                                Cancel
                              </AlertDialogCancel>
                              <AlertDialogAction
                                onClick={handleLeaveTeam}
                                className="border-brutal"
                              >
                                Leave Team
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* ================= PURCHASED FEATURES ================= */}
            <div>
              <div className="border-brutal bg-foreground text-background px-6 py-4">
                <h2 className="font-mono text-lg font-bold uppercase">
                  Owned Features
                </h2>
              </div>

              <div className="border-x-brutal border-b-brutal">
                {purchasedFeatures.length > 0 ? (
                  purchasedFeatures.map((feature: TeamFeature, idx) => (
                    <div
                      key={feature.id}
                      className="flex items-center justify-between px-6 py-5 border-b last:border-b-0 bg-background"
                    >
                      <div className="flex items-center gap-6">
                        <span className="w-9 h-7 flex items-center justify-center bg-secondary text-secondary-foreground font-mono text-sm border-brutal">
                          {String(idx + 1).padStart(2, "0")}
                        </span>

                        <div>
                          <span className="font-mono text-lg font-semibold">
                            {feature.feature}
                          </span>
                          <div className="text-sm text-muted-foreground mt-1">
                            {feature.type} •{" "}
                            {feature.biddedPrice || feature.initialPrice} tokens
                          </div>
                        </div>
                      </div>

                      <Badge
                        variant="secondary"
                        className="border-brutal uppercase"
                      >
                        {feature.status}
                      </Badge>
                    </div>
                  ))
                ) : (
                  <div className="px-6 py-8 text-center text-muted-foreground">
                    No features owned yet
                  </div>
                )}
              </div>
            </div>

            {/* ================= SUMMARY STATS ================= */}
            <div className="grid grid-cols-6 border-brutal">
              <div className="p-6 text-center border-r-brutal bg-secondary/40">
                <div className="font-mono text-4xl font-bold text-success">
                  {purchasedFeatures.length}
                </div>
                <div className="system-label mt-2">OWNED FEATURES</div>
              </div>

              <div className="p-6 text-center border-r-brutal">
                <div className="font-mono text-4xl font-bold">
                  {team.members?.length || 0}
                </div>
                <div className="system-label mt-2">TEAM MEMBERS</div>
              </div>

              <div className="p-6 text-center border-r-brutal">
                <div className="font-mono text-4xl font-bold text-accent">
                  {team.solvedQuestions?.length ?? 0}
                </div>
                <div className="system-label mt-2">CHALLENGES SOLVED</div>
              </div>

              <div className="p-6 text-center border-r-brutal">
                <div className="font-mono text-4xl font-bold text-accent">
                  {team.solvedRiddles?.length ?? 0}
                </div>
                <div className="system-label mt-2">MISCELLANEOUS SOLVED</div>
              </div>

              <div className="p-6 text-center border-r-brutal">
                <div className="font-mono text-4xl font-bold text-accent">
                  {team.solvedDebugChallenges?.length ?? 0}
                </div>
                <div className="system-label mt-2">DEBUG SOLVED</div>
              </div>

              <div className="p-6 text-center">
                <div className="font-mono text-4xl font-bold text-accent">
                  {(team.solvedQuestions?.length ?? 0) +
                    (team.solvedRiddles?.length ?? 0) +
                    (team.solvedDebugChallenges?.length ?? 0)}
                </div>
                <div className="system-label mt-2">TOTAL SOLVED</div>
              </div>
            </div>

            {/* SOLVED CHALLENGES LIST */}
            <div className="border-brutal border-t-0">
              <div className="bg-foreground text-background px-6 py-4">
                <h3 className="font-mono text-lg font-bold uppercase">
                  SOLVED CHALLENGES
                </h3>
              </div>
              <div className="p-6">
                {team.solvedQuestions && team.solvedQuestions.length > 0 ? (
                  <div className="grid gap-4">
                    {Array.isArray(questions) &&
                      questions
                        .filter(
                          (q: Question) =>
                            q.id &&
                            Array.isArray(team.solvedQuestions) &&
                            team.solvedQuestions.includes(q.id.toString())
                        )
                        .map((question: Question) => (
                          <div
                            key={question.id?.toString() || Math.random()}
                            className="flex items-center justify-between p-4 border-brutal bg-background"
                          >
                            <div>
                              <div className="font-mono text-lg font-bold">
                                {question.title}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {question.points} tokens
                              </div>
                            </div>
                            <div className="font-mono text-xl text-success">
                              ✓
                            </div>
                          </div>
                        ))}
                  </div>
                ) : (
                  <div className="text-center text-muted-foreground py-8">
                    No challenges solved yet
                  </div>
                )}
              </div>
            </div>

            {/* SOLVED MISCELLANEOUS LIST */}
            <div className="border-brutal border-t-0">
              <div className="bg-foreground text-background px-6 py-4">
                <h3 className="font-mono text-lg font-bold uppercase">
                  SOLVED MISCELLANEOUS
                </h3>
              </div>
              <div className="p-6">
                {team.solvedRiddles && team.solvedRiddles.length > 0 ? (
                  <div className="grid gap-4">
                    {Array.isArray(riddles) &&
                      riddles
                        .filter(
                          (r: Riddle) =>
                            r.id &&
                            Array.isArray(team.solvedRiddles) &&
                            team.solvedRiddles.includes(r.id.toString())
                        )
                        .map((riddle: Riddle) => (
                          <div
                            key={riddle.id?.toString() || Math.random()}
                            className="flex items-center justify-between p-4 border-brutal bg-background"
                          >
                            <div>
                              <div className="font-mono text-lg font-bold">
                                {riddle.name}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {riddle.points} tokens
                              </div>
                            </div>
                            <div className="font-mono text-xl text-success">
                              ✓
                            </div>
                          </div>
                        ))}
                  </div>
                ) : (
                  <div className="text-center text-muted-foreground py-8">
                    No miscellaneous challenges solved yet
                  </div>
                )}
              </div>
            </div>

            {/* SOLVED DEBUG CHALLENGES LIST */}
            <div className="border-brutal border-t-0">
              <div className="bg-foreground text-background px-6 py-4">
                <h3 className="font-mono text-lg font-bold uppercase">
                  SOLVED DEBUG CHALLENGES
                </h3>
              </div>
              <div className="p-6">
                {team.solvedDebugChallenges &&
                team.solvedDebugChallenges.length > 0 ? (
                  <div className="grid gap-4">
                    {Array.isArray(debugChallenges) &&
                      debugChallenges
                        .filter(
                          (dc: DebugChallenge) =>
                            dc._id &&
                            Array.isArray(team.solvedDebugChallenges) &&
                            team.solvedDebugChallenges.includes(
                              dc._id.toString()
                            )
                        )
                        .map((challenge: DebugChallenge) => (
                          <div
                            key={challenge._id}
                            className="flex items-center justify-between p-4 border-brutal bg-background"
                          >
                            <div>
                              <div className="font-mono text-lg font-bold">
                                {challenge.title}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {challenge.points} tokens
                              </div>
                            </div>
                            <div className="font-mono text-xl text-success">
                              ✓
                            </div>
                          </div>
                        ))}
                  </div>
                ) : (
                  <div className="text-center text-muted-foreground py-8">
                    No debug challenges solved yet
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </PageLayout>
  );
};

export default ProfilePage;
