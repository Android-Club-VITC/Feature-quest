"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchUserTeam } from "@/src/services/FetchUserTeam";
import { toast } from "sonner";
import { useState } from "react";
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

interface Feature {
  id: string;
  feature: string;
  type: "advanced" | "normal";
  initialPrice: number;
  biddedPrice?: number;
  status: "bidding" | "owned" | "not_released" | "available" | "purchased";
  owningTeam?: string;
  purchasedByTeams?: Array<{
    id: string;
    name: string;
    purchasePrice: number;
    purchasedAt: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export default function FeatureShopPage() {
  const queryClient = useQueryClient();
  const [confirmPurchase, setConfirmPurchase] = useState<Feature | null>(null);
  const [pendingPurchases, setPendingPurchases] = useState<Set<string>>(
    new Set()
  );

  const { data: team } = useQuery({
    queryKey: ["user-team"],
    queryFn: fetchUserTeam,
  });

  const { data: features } = useQuery({
    queryKey: ["shop-features"],
    queryFn: async () => {
      const res = await fetch("/api/features");
      const data = await res.json();
      return data.features as Feature[];
    },
  });

  const purchaseMutation = useMutation({
    mutationFn: async (featureId: string) => {
      const res = await fetch("/api/features", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ featureId }),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error);
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shop-features"] });
      queryClient.invalidateQueries({ queryKey: ["user-team"] });
      toast.success("Feature purchased successfully!");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
    onSettled: (_, __, variables) => {
      setPendingPurchases((prev) => {
        const newSet = new Set(prev);
        newSet.delete(variables);
        return newSet;
      });
    },
  });

  const handlePurchase = (feature: Feature) => {
    if (!team) {
      toast.error("You must be in a team to purchase features");
      return;
    }
    setConfirmPurchase(feature);
  };

  const confirmPurchaseAction = () => {
    if (confirmPurchase) {
      setPendingPurchases((prev) => new Set(prev).add(confirmPurchase.id));
      purchaseMutation.mutate(confirmPurchase.id);
      setConfirmPurchase(null);
    }
  };

  const advanced = features?.filter((f) => f.type === "advanced") ?? [];
  const normal = features?.filter((f) => f.type === "normal") ?? [];

  const renderGrid = (list: Feature[]) => (
    <div className="grid md:grid-cols-2 gap-6">
      {list.map((feature) => {
        const affordable = team && team.currentPoints >= feature.initialPrice;
        const isOwnedByUserTeam =
          feature.type === "advanced"
            ? feature.owningTeam === team?.name
            : feature.purchasedByTeams?.some(
                (purchase) => purchase.name === team?.name
              ) || false;
        const isOwned =
          feature.type === "advanced"
            ? feature.status === "purchased" || feature.status === "owned"
            : false; // Normal features are never "owned" in the single-ownership sense
        const isAvailable = feature.status === "available";
        const isBidding = feature.status === "bidding";
        const isNotReleased = feature.status === "not_released";
        const canPurchase =
          feature.type === "advanced"
            ? isAvailable && !isOwned && affordable
            : isAvailable && !isOwnedByUserTeam && affordable; // Normal features can be purchased by multiple teams

        return (
          <div
            key={feature.id}
            className={`border-brutal p-8 relative ${
              isOwnedByUserTeam
                ? "bg-success/20 border-success"
                : isOwned
                ? "bg-muted/50"
                : isAvailable
                ? "bg-secondary"
                : "bg-background"
            }`}
          >
            {/* Status Badge */}
            <div className="absolute top-4 left-4 system-label">
              {isOwnedByUserTeam
                ? "YOUR TEAM OWNS"
                : isOwned
                ? "TEAM OWNED"
                : isBidding
                ? "BIDDING"
                : isAvailable
                ? feature.type === "normal" &&
                  feature.purchasedByTeams &&
                  feature.purchasedByTeams.length > 0
                  ? `${feature.purchasedByTeams.length} TEAM${
                      feature.purchasedByTeams.length > 1 ? "S" : ""
                    } OWN${feature.purchasedByTeams.length > 1 ? "" : "S"}`
                  : "AVAILABLE"
                : isNotReleased
                ? "NOT RELEASED"
                : "UNKNOWN"}
            </div>

            {/* Feature Type Badge */}
            {feature.type === "advanced" && (
              <div className="absolute top-4 right-4 rotate-6 border-brutal bg-warning px-3 py-1 font-mono text-xs text-warning-foreground">
                ADVANCED
              </div>
            )}

            <h3 className="mt-8 mb-4 text-2xl font-bold uppercase">
              {feature.feature}
            </h3>

            {/* Status Details */}
            <div className="mb-4 space-y-2">
              <div className="text-sm">
                <span className="font-mono font-bold">STATUS:</span>{" "}
                <span
                  className={`font-mono ${
                    isOwnedByUserTeam
                      ? "text-success"
                      : isOwned
                      ? "text-muted-foreground"
                      : isAvailable
                      ? "text-primary"
                      : "text-muted-foreground"
                  }`}
                >
                  {feature.status.toUpperCase()}
                </span>
              </div>

              {feature.type === "advanced" && feature.owningTeam && (
                <div className="text-sm">
                  <span className="font-mono font-bold">OWNED BY:</span>{" "}
                  <span
                    className={`font-mono ${
                      isOwnedByUserTeam
                        ? "text-success font-bold"
                        : "text-foreground"
                    }`}
                  >
                    {feature.owningTeam}
                    {isOwnedByUserTeam && " (YOUR TEAM)"}
                  </span>
                </div>
              )}

              {feature.type === "normal" &&
                feature.purchasedByTeams &&
                feature.purchasedByTeams.length > 0 && (
                  <div className="text-sm">
                    <span className="font-mono font-bold">PURCHASED BY:</span>{" "}
                    <span className="font-mono text-foreground">
                      {feature.purchasedByTeams.length} team
                      {feature.purchasedByTeams.length > 1 ? "s" : ""}
                      {isOwnedByUserTeam && " (including your team)"}
                    </span>
                  </div>
                )}

              {feature.biddedPrice && (
                <div className="text-sm">
                  <span className="font-mono font-bold">BID PRICE:</span>{" "}
                  <span className="font-mono">{feature.biddedPrice} TKNS</span>
                </div>
              )}
            </div>

            <div className="flex items-end justify-between">
              <div className="font-mono text-xl">
                {feature.initialPrice} TKNS
              </div>

              {isOwnedByUserTeam ? (
                <span className="px-6 py-2 border-brutal bg-success text-success-foreground font-mono">
                  {feature.type === "advanced" ? "YOUR TEAM OWNS" : "PURCHASED"}
                </span>
              ) : isOwned ? (
                <span className="px-6 py-2 border-brutal bg-muted text-muted-foreground font-mono">
                  OWNED BY {feature.owningTeam}
                </span>
              ) : isBidding ? (
                <span className="px-6 py-2 border-brutal bg-warning text-warning-foreground font-mono">
                  BIDDING IN PROGRESS
                </span>
              ) : isAvailable ? (
                feature.type === "normal" ? (
                  // Normal features can be purchased by multiple teams
                  affordable ? (
                    <button
                      onClick={() => handlePurchase(feature)}
                      disabled={pendingPurchases.has(feature.id)}
                      className="btn-primary disabled:opacity-50"
                    >
                      {pendingPurchases.has(feature.id)
                        ? "PURCHASING..."
                        : "PURCHASE"}
                    </button>
                  ) : (
                    <span className="px-6 py-2 border-brutal bg-muted text-muted-foreground font-mono">
                      INSUFFICIENT TOKENS
                    </span>
                  )
                ) : // Advanced features follow single ownership
                affordable ? (
                  <button
                    onClick={() => handlePurchase(feature)}
                    disabled={pendingPurchases.has(feature.id)}
                    className="btn-primary disabled:opacity-50"
                  >
                    {pendingPurchases.has(feature.id)
                      ? "PURCHASING..."
                      : "PURCHASE"}
                  </button>
                ) : (
                  <span className="px-6 py-2 border-brutal bg-muted text-muted-foreground font-mono">
                    INSUFFICIENT TOKENS
                  </span>
                )
              ) : isNotReleased ? (
                <span className="px-6 py-2 border-brutal bg-muted text-muted-foreground font-mono">
                  NOT RELEASED
                </span>
              ) : (
                <span className="px-6 py-2 border-brutal bg-muted text-muted-foreground font-mono">
                  UNAVAILABLE
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-12">
      {/* HEADER */}
      <div className="grid grid-cols-[1fr_320px] border-brutal">
        <div className="p-10">
          <h1 className="text-5xl font-bold uppercase tracking-tight text-black">
            FEATURE_SHOP
          </h1>
        </div>

        {/* TOKEN PANEL */}
        <div
          className="p-10 text-right border-l-brutal bg-black"
          style={{ backgroundColor: "#000000" }}
        >
          <div className="system-label mb-2 text-white">CURRENT_BALANCE</div>
          <div className="font-mono text-5xl font-bold text-white">
            {team?.currentPoints ?? 0} TKNS
          </div>
        </div>
      </div>

      {/* ADVANCED FEATURES */}
      <div className="space-y-4">
        <div
          className="border-brutal px-6 py-4"
          style={{ backgroundColor: "#ff6b35", opacity: 0.9 }}
        >
          <h2 className="font-mono text-xl font-bold uppercase text-black">
            Advanced Features (Auction Only)
          </h2>
          <p className="text-sm text-black/80 mt-1">
            These features are only available through admin auctions
          </p>
        </div>
        {renderGrid(advanced)}
      </div>

      {/* NORMAL FEATURES */}
      <div className="space-y-4">
        <div
          className="border-brutal px-6 py-4"
          style={{ backgroundColor: "#ff6b35", opacity: 0.9 }}
        >
          <h2 className="font-mono text-xl font-bold uppercase text-black">
            Normal Features (Direct Purchase)
          </h2>
          <p className="text-sm text-black/80 mt-1">
            Purchase these features directly with your team tokens
          </p>
        </div>
        {renderGrid(normal)}
      </div>

      {/* Purchase Confirmation Dialog */}
      <AlertDialog
        open={!!confirmPurchase}
        onOpenChange={() => setConfirmPurchase(null)}
      >
        <AlertDialogContent className="border-brutal bg-background">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-mono text-2xl font-bold uppercase text-center">
              CONFIRM PURCHASE
            </AlertDialogTitle>
            <AlertDialogDescription className="font-mono text-center text-base">
              Are you sure you want to purchase{" "}
              <strong className="text-primary">
                {confirmPurchase?.feature}
              </strong>{" "}
              for{" "}
              <strong className="text-primary">
                {confirmPurchase?.initialPrice} TKNS
              </strong>
              ?
              <br />
              <br />
              This action cannot be undone. The feature will be owned by your
              team: <strong className="text-primary">{team?.name}</strong>.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col gap-4 sm:flex-col">
            <AlertDialogCancel
              disabled={
                confirmPurchase
                  ? pendingPurchases.has(confirmPurchase.id)
                  : false
              }
              className="border-brutal bg-muted text-muted-foreground font-mono uppercase hover:bg-muted/80 w-full"
            >
              CANCEL
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmPurchaseAction}
              disabled={
                confirmPurchase
                  ? pendingPurchases.has(confirmPurchase.id)
                  : false
              }
              className="border-brutal font-mono uppercase hover:opacity-90 w-full"
              style={{
                backgroundColor: "#00d4ff",
                color: "#000",
                border: "3px solid #000",
              }}
            >
              {confirmPurchase && pendingPurchases.has(confirmPurchase.id)
                ? "PURCHASING..."
                : "CONFIRM PURCHASE"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
