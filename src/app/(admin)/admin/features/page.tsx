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
  owningTeam: string | null;
  pointsRequired: number;
  status: "bidding" | "owned" | "not_released";
  createdAt: string;
  updatedAt: string;
}

export default function AdminFeaturesPage() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newFeature, setNewFeature] = useState({
    feature: "",
    pointsRequired: "",
    status: "not_released" as "bidding" | "owned" | "not_released",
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
        pointsRequired: "",
        status: "not_released",
      });
      toast.success("Feature created successfully!");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const handleCreateFeature = () => {
    if (!newFeature.feature || !newFeature.pointsRequired) {
      toast.error("Please fill in all required fields");
      return;
    }
    createFeatureMutation.mutate(newFeature);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "bidding":
        return <Badge variant="secondary">Bidding</Badge>;
      case "owned":
        return <Badge variant="default">Owned</Badge>;
      case "not_released":
        return <Badge variant="outline">Not Released</Badge>;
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
                  <Label htmlFor="pointsRequired" className="text-right">
                    Points Required *
                  </Label>
                  <Input
                    id="pointsRequired"
                    type="number"
                    value={newFeature.pointsRequired}
                    onChange={(e) =>
                      setNewFeature((prev) => ({
                        ...prev,
                        pointsRequired: e.target.value,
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
                    onValueChange={(
                      value: "bidding" | "owned" | "not_released"
                    ) => setNewFeature((prev) => ({ ...prev, status: value }))}
                  >
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="not_released">Not Released</SelectItem>
                      <SelectItem value="bidding">Bidding</SelectItem>
                      <SelectItem value="owned">Owned</SelectItem>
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
                    <TableHead>Points Required</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Owning Team</TableHead>
                    <TableHead>Created At</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {featuresData?.features?.map((feature: Feature) => (
                    <TableRow key={feature.id}>
                      <TableCell className="font-medium">
                        {feature.feature}
                      </TableCell>
                      <TableCell>{feature.pointsRequired}</TableCell>
                      <TableCell>{getStatusBadge(feature.status)}</TableCell>
                      <TableCell>
                        {feature.owningTeam ? feature.owningTeam : "None"}
                      </TableCell>
                      <TableCell>
                        {new Date(feature.createdAt).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
