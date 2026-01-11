"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/components/ui/table";
import { Badge } from "@/src/components/ui/badge";
import { Skeleton } from "@/src/components/ui/skeleton";
import { Button } from "@/src/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/src/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/src/components/ui/alert-dialog";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/components/ui/select";

interface Feature {
  id: string;
  feature: string;
  type: "advanced" | "normal";
  owningTeam: string | null;
  purchasedByTeams?: Array<{
    id: string;
    name: string;
    purchasePrice: number;
    purchasedAt: string;
  }>;
  initialPrice: number;
  biddedPrice?: number;
  status: "bidding" | "owned" | "not_released" | "available" | "purchased";
  createdAt: string;
  updatedAt: string;
}

interface Team {
  id: string;
  name: string;
  currentPoints: number;
}

export default function AdminFeaturesPage() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isStartBiddingDialogOpen, setIsStartBiddingDialogOpen] =
    useState(false);
  const [isPurchasedTeamsDialogOpen, setIsPurchasedTeamsDialogOpen] =
    useState(false);
  const [selectedFeature, setSelectedFeature] = useState<Feature | null>(null);
  const [featureToDelete, setFeatureToDelete] = useState<Feature | null>(null);
  const [newFeature, setNewFeature] = useState({
    feature: "",
    type: "advanced" as "advanced" | "normal",
    initialPrice: "",
    status: "not_released" as
      | "bidding"
      | "owned"
      | "not_released"
      | "available"
      | "purchased",
  });
  const [assignData, setAssignData] = useState({
    teamId: "",
    bidPoints: "",
  });

  const queryClient = useQueryClient();

  const { data: featuresData, isLoading } = useQuery({
    queryKey: ["admin-features"],
    queryFn: async () => {
      const response = await fetch("/api/admin/features");
      if (!response.ok) {
        throw new Error("Failed to fetch features");
      }
      return response.json();
    },
  });

  const { data: teamsData } = useQuery({
    queryKey: ["admin-teams"],
    queryFn: async () => {
      const response = await fetch("/api/admin/teams");
      if (!response.ok) {
        throw new Error("Failed to fetch teams");
      }
      return response.json();
    },
  });

  const createFeatureMutation = useMutation({
    mutationFn: async (featureData: typeof newFeature) => {
      const response = await fetch("/api/admin/features", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(featureData),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error);
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-features"] });
      setIsCreateDialogOpen(false);
      setNewFeature({
        feature: "",
        type: "advanced",
        initialPrice: "",
        status: "not_released",
      });
      toast.success("Feature created successfully!");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const deleteFeatureMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch("/api/admin/features", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error);
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-features"] });
      toast.success("Feature deleted successfully!");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const assignFeatureMutation = useMutation({
    mutationFn: async (data: {
      id: string;
      owningTeam: string;
      bidPoints: number;
    }) => {
      const response = await fetch("/api/admin/features", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error);
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-features"] });
      queryClient.invalidateQueries({ queryKey: ["admin-teams"] });
      setIsAssignDialogOpen(false);
      setSelectedFeature(null);
      setAssignData({ teamId: "", bidPoints: "" });
      toast.success("Feature assigned successfully!");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async (data: { id: string; status: string }) => {
      const response = await fetch("/api/admin/features", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error);
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-features"] });
      toast.success("Feature status updated successfully!");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const handleCreateFeature = () => {
    if (!newFeature.feature || !newFeature.initialPrice) {
      toast.error("Please fill in all required fields");
      return;
    }
    createFeatureMutation.mutate(newFeature);
  };

  const handleDeleteFeature = (feature: Feature) => {
    setFeatureToDelete(feature);
    setIsDeleteDialogOpen(true);
  };

  const confirmDeleteFeature = () => {
    if (featureToDelete) {
      deleteFeatureMutation.mutate(featureToDelete.id);
      setIsDeleteDialogOpen(false);
      setFeatureToDelete(null);
    }
  };

  const handleAssignFeature = () => {
    if (!selectedFeature || !assignData.teamId || !assignData.bidPoints) {
      toast.error("Please fill in all fields");
      return;
    }

    const bidPoints = parseInt(assignData.bidPoints);
    if (bidPoints <= 0) {
      toast.error("Bid points must be positive");
      return;
    }

    // Find selected team
    const selectedTeam = teamsData?.teams?.find(
      (team: Team) => team.id === assignData.teamId
    );
    if (!selectedTeam) {
      toast.error("Selected team not found");
      return;
    }

    if (selectedTeam.currentPoints < bidPoints) {
      toast.error(
        `Team "${selectedTeam.name}" has only ${selectedTeam.currentPoints} points, but ${bidPoints} are required.`
      );
      return;
    }

    assignFeatureMutation.mutate({
      id: selectedFeature.id,
      owningTeam: assignData.teamId,
      bidPoints: bidPoints,
    });
  };

  const handleStartBidding = (feature: Feature) => {
    setSelectedFeature(feature);
    setIsStartBiddingDialogOpen(true);
  };

  const confirmStartBidding = () => {
    if (selectedFeature) {
      updateStatusMutation.mutate({
        id: selectedFeature.id,
        status: "bidding",
      });
      setIsStartBiddingDialogOpen(false);
      setSelectedFeature(null);
    }
  };

  const handleStopBidding = (feature: Feature) => {
    updateStatusMutation.mutate({
      id: feature.id,
      status: "not_released",
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "bidding":
        return <Badge variant="secondary">Bidding</Badge>;
      case "owned":
        return <Badge variant="default">Owned</Badge>;
      case "not_released":
        return <Badge variant="outline">Not Released</Badge>;
      case "available":
        return <Badge variant="secondary">Available</Badge>;
      case "purchased":
        return <Badge variant="default">Purchased</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">Feature Management</h2>
            <p className="text-muted-foreground">
              Create and manage features for teams to bid on
            </p>
          </div>
          <Dialog
            open={isCreateDialogOpen}
            onOpenChange={setIsCreateDialogOpen}
          >
            <DialogTrigger asChild>
              <Button>Create Feature</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Create New Feature</DialogTitle>
                <DialogDescription>
                  Add a new feature that teams can bid on.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="feature" className="text-right">
                    Feature *
                  </Label>
                  <Input
                    id="feature"
                    value={newFeature.feature}
                    onChange={(e) =>
                      setNewFeature((prev) => ({
                        ...prev,
                        feature: e.target.value,
                      }))
                    }
                    className="col-span-3"
                    placeholder="Feature name"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="type" className="text-right">
                    Type *
                  </Label>
                  <Select
                    value={newFeature.type}
                    onValueChange={(value: "advanced" | "normal") =>
                      setNewFeature((prev) => ({
                        ...prev,
                        type: value,
                        status:
                          value === "normal" ? "available" : "not_released",
                      }))
                    }
                  >
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="advanced">Advanced</SelectItem>
                      <SelectItem value="normal">Normal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="initialPrice" className="text-right">
                    Price *
                  </Label>
                  <Input
                    id="initialPrice"
                    type="number"
                    value={newFeature.initialPrice}
                    onChange={(e) =>
                      setNewFeature((prev) => ({
                        ...prev,
                        initialPrice: e.target.value,
                      }))
                    }
                    className="col-span-3"
                    placeholder="100"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="status" className="text-right">
                    Status
                  </Label>
                  <Select
                    value={newFeature.status}
                    onValueChange={(value: typeof newFeature.status) =>
                      setNewFeature((prev) => ({ ...prev, status: value }))
                    }
                  >
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      {newFeature.type === "advanced" ? (
                        <>
                          <SelectItem value="not_released">
                            Not Released
                          </SelectItem>
                          <SelectItem value="bidding">Bidding</SelectItem>
                          <SelectItem value="owned">Owned</SelectItem>
                        </>
                      ) : (
                        <>
                          <SelectItem value="available">Available</SelectItem>
                          <SelectItem value="purchased">Purchased</SelectItem>
                        </>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="submit"
                  onClick={handleCreateFeature}
                  disabled={createFeatureMutation.isPending}
                >
                  {createFeatureMutation.isPending
                    ? "Creating..."
                    : "Create Feature"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Assign Advanced Feature to Team</DialogTitle>
              <DialogDescription>
                Assign &quot;{selectedFeature?.feature}&quot; (Advanced) to a
                team and deduct bid points. Ensure the team has sufficient
                points.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="team" className="text-right">
                  Team *
                </Label>
                <Select
                  value={assignData.teamId}
                  onValueChange={(value) =>
                    setAssignData((prev) => ({ ...prev, teamId: value }))
                  }
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select team" />
                  </SelectTrigger>
                  <SelectContent>
                    {teamsData?.teams?.map((team: Team) => (
                      <SelectItem key={team.id} value={team.id}>
                        {team.name} - {team.currentPoints} points
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="bidPoints" className="text-right">
                  Bid Points *
                </Label>
                <Input
                  id="bidPoints"
                  type="number"
                  value={assignData.bidPoints}
                  onChange={(e) =>
                    setAssignData((prev) => ({
                      ...prev,
                      bidPoints: e.target.value,
                    }))
                  }
                  className="col-span-3"
                  placeholder="Enter bid points"
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="submit"
                onClick={handleAssignFeature}
                disabled={assignFeatureMutation.isPending}
              >
                {assignFeatureMutation.isPending
                  ? "Assigning..."
                  : "Assign Feature"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <AlertDialog
          open={isDeleteDialogOpen}
          onOpenChange={setIsDeleteDialogOpen}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the
                feature &quot;{featureToDelete?.feature}&quot;.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={confirmDeleteFeature}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <AlertDialog
          open={isStartBiddingDialogOpen}
          onOpenChange={setIsStartBiddingDialogOpen}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Start Bidding?</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to start bidding for &quot;
                {selectedFeature?.feature}&quot;? This will change the status to
                &quot;Bidding&quot; and allow teams to bid on it.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={confirmStartBidding}
                disabled={updateStatusMutation.isPending}
              >
                {updateStatusMutation.isPending
                  ? "Starting..."
                  : "Start Bidding"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Card>
          <CardHeader>
            <CardTitle>Features</CardTitle>
            <CardDescription>View and manage all features</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-center space-x-4">
                    <Skeleton className="h-4 w-[200px]" />
                    <Skeleton className="h-4 w-[100px]" />
                    <Skeleton className="h-4 w-[100px]" />
                    <Skeleton className="h-4 w-[100px]" />
                  </div>
                ))}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Feature</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Bidded Price</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>
                      {featuresData?.features?.some(
                        (f: Feature) =>
                          f.type === "normal" && f.purchasedByTeams?.length
                      )
                        ? "Purchased/Owned By"
                        : "Owning Team"}
                    </TableHead>
                    <TableHead>Created At</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {featuresData?.features?.map((feature: Feature) => (
                    <TableRow key={feature.id}>
                      <TableCell className="font-medium">
                        {feature.feature}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            feature.type === "advanced"
                              ? "default"
                              : "secondary"
                          }
                        >
                          {feature.type}
                        </Badge>
                      </TableCell>
                      <TableCell>{feature.initialPrice}</TableCell>
                      <TableCell>
                        {feature.biddedPrice ? feature.biddedPrice : "N/A"}
                      </TableCell>
                      <TableCell>{getStatusBadge(feature.status)}</TableCell>
                      <TableCell>
                        {feature.type === "advanced" ? (
                          feature.owningTeam ? (
                            feature.owningTeam
                          ) : (
                            "None"
                          )
                        ) : feature.purchasedByTeams &&
                          feature.purchasedByTeams.length > 0 ? (
                          <div className="flex flex-col gap-1">
                            {feature.purchasedByTeams.map((purchase, index) => (
                              <div key={index} className="text-sm">
                                <span className="font-medium">
                                  {purchase.name}
                                </span>
                                <span className="text-muted-foreground ml-1">
                                  ({purchase.purchasePrice} pts)
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          "None"
                        )}
                      </TableCell>
                      <TableCell>
                        {new Date(feature.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          {feature.type === "advanced" &&
                            feature.status === "not_released" && (
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => handleStartBidding(feature)}
                                disabled={updateStatusMutation.isPending}
                              >
                                Start Bidding
                              </Button>
                            )}
                          {feature.type === "advanced" &&
                            feature.status === "bidding" && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleStopBidding(feature)}
                                disabled={updateStatusMutation.isPending}
                              >
                                Stop Bidding
                              </Button>
                            )}
                          {feature.type === "advanced" &&
                            feature.status !== "owned" && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSelectedFeature(feature);
                                  setIsAssignDialogOpen(true);
                                }}
                              >
                                Assign
                              </Button>
                            )}
                          {feature.type === "normal" &&
                            feature.purchasedByTeams &&
                            feature.purchasedByTeams.length > 0 && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSelectedFeature(feature);
                                  setIsPurchasedTeamsDialogOpen(true);
                                }}
                              >
                                View Teams ({feature.purchasedByTeams.length})
                              </Button>
                            )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDeleteFeature(feature)}
                          >
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Dialog
          open={isPurchasedTeamsDialogOpen}
          onOpenChange={setIsPurchasedTeamsDialogOpen}
        >
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>
                Teams that Purchased: {selectedFeature?.feature}
              </DialogTitle>
              <DialogDescription>
                List of all teams that have purchased this normal feature.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              {selectedFeature?.purchasedByTeams &&
              selectedFeature.purchasedByTeams.length > 0 ? (
                <div className="space-y-3">
                  {selectedFeature.purchasedByTeams.map((purchase, index) => (
                    <div
                      key={purchase.id}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-sm font-medium">
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-medium">{purchase.name}</p>
                          <p className="text-sm text-muted-foreground">
                            Purchased on{" "}
                            {new Date(
                              purchase.purchasedAt
                            ).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-mono font-bold">
                          {purchase.purchasePrice} TKNS
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">
                  No teams have purchased this feature yet.
                </p>
              )}
            </div>
            <DialogFooter>
              <Button onClick={() => setIsPurchasedTeamsDialogOpen(false)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
