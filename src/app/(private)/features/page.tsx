"use client";

import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/components/ui/table";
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
import { Skeleton } from "@/src/components/ui/skeleton";
import { toast } from "sonner";
import { fetchUserTeam } from "@/src/services/FetchUserTeam";

interface Feature {
  id: string;
  feature: string;
  type: "advanced" | "normal";
  owningTeam: string | null;
  initialPrice: number;
  biddedPrice?: number;
  status: "bidding" | "owned" | "not_released" | "available" | "purchased";
  createdAt: string;
}

export default function PublicFeaturesPage() {
  const queryClient = useQueryClient();

  const { data: featuresData, isLoading } = useQuery({
    queryKey: ["public-features"],
    queryFn: async () => {
      const res = await fetch("/api/features");
      return res.json();
    },
  });

  const { data: teamData } = useQuery({
    queryKey: ["user-team"],
    queryFn: fetchUserTeam,
  });

  const [featureToBuy, setFeatureToBuy] = React.useState<Feature | null>(null);

  const buyFeatureMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch("/api/features", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ featureId: id }),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["public-features"] });
      queryClient.invalidateQueries({ queryKey: ["user-team"] });
      toast.success("Feature purchased");
    },
  });

  const advanced = featuresData?.features?.filter((f: Feature) => f.type === "advanced") || [];
  const normal = featuresData?.features?.filter((f: Feature) => f.type === "normal") || [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-12">

      {/* Header */}
      <div className="space-y-2 text-center">
        <h1 className="text-4xl font-bold uppercase tracking-tight">Features</h1>
        <p className="system-label text-base">Explore & unlock powerful upgrades</p>
      </div>

      {/* Advanced */}
      <section className="border-brutal bg-background">
        <div className="border-b-brutal bg-foreground text-background px-6 py-5">
          <h2 className="font-mono text-xl uppercase">Advanced Features</h2>
          <p className="text-sm opacity-80">Assigned through bidding & admin control</p>
        </div>

        <div className="p-6">
          {isLoading ? (
            <Skeleton className="h-32 w-full" />
          ) : (
            <Table className="border-brutal">
              <TableHeader>
                <TableRow className="border-b-brutal bg-surface-sunken">
                  <TableHead>Feature</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Bidded</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {advanced.map((f: Feature) => (
                  <TableRow key={f.id} className="border-b-brutal hover:bg-secondary/30">
                    <TableCell>{f.feature}</TableCell>
                    <TableCell>{f.initialPrice} pts</TableCell>
                    <TableCell>{f.biddedPrice ?? "-"}</TableCell>
                    <TableCell>{f.status}</TableCell>
                    <TableCell>{f.owningTeam ?? "-"}</TableCell>
                    <TableCell>{new Date(f.createdAt).toLocaleDateString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </section>

      {/* Normal */}
      <section className="border-brutal bg-background">
        <div className="border-b-brutal bg-foreground text-background px-6 py-5">
          <h2 className="font-mono text-xl uppercase">Normal Features</h2>
          <p className="text-sm opacity-80">Direct purchase with points</p>
        </div>

        <div className="p-6">
          <Table className="border-brutal">
            <TableHeader>
              <TableRow className="border-b-brutal bg-surface-sunken">
                <TableHead>Feature</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {normal.map((f: Feature) => (
                <TableRow key={f.id} className="border-b-brutal hover:bg-secondary/30">
                  <TableCell>{f.feature}</TableCell>
                  <TableCell>{f.initialPrice} pts</TableCell>
                  <TableCell>{f.status}</TableCell>
                  <TableCell>{f.owningTeam ?? "-"}</TableCell>
                  <TableCell>{new Date(f.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell>
                    {f.status === "available" && (teamData?.currentPoints ?? 0) >= f.initialPrice && (
                      <button
                        className="btn-secondary text-sm px-4 py-2"
                        onClick={() => setFeatureToBuy(f)}
                      >
                        Buy
                      </button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>

      {/* Buy Dialog */}
      <AlertDialog open={!!featureToBuy} onOpenChange={() => setFeatureToBuy(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Purchase</AlertDialogTitle>
            <AlertDialogDescription>
              Buy "{featureToBuy?.feature}" for {featureToBuy?.initialPrice} points?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => buyFeatureMutation.mutate(featureToBuy!.id)}>
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </div>
  );
}
