"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchUserTeam } from "@/src/services/FetchUserTeam";

interface Feature {
  id: string;
  feature: string;
  type: "advanced" | "normal";
  initialPrice: number;
  status: "available" | "locked";
}

export default function FeatureShopPage() {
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

  const advanced = features?.filter(f => f.type === "advanced") ?? [];
  const normal = features?.filter(f => f.type === "normal") ?? [];

  const renderGrid = (list: Feature[]) => (
    <div className="grid md:grid-cols-2 gap-6">
      {list.map((feature) => {
        const affordable = team && team.currentPoints >= feature.initialPrice;
        const locked = feature.status === "locked";

        return (
          <div
            key={feature.id}
            className={`border-brutal p-8 relative ${locked ? "bg-background" : "bg-secondary"}`}
          >
            <div className="absolute top-4 left-4 system-label">
              {locked ? "SYSTEM_LOCKED" : "AVAILABLE_NOW"}
            </div>

            <h3 className="mt-8 mb-10 text-2xl font-bold uppercase">
              {feature.feature}
            </h3>

            <div className="flex items-end justify-between">
              <div className="font-mono text-xl">
                {feature.initialPrice} TKNS
              </div>

              {locked ? (
                <span className="px-6 py-2 border-brutal bg-muted text-muted-foreground font-mono">
                  LOCKED
                </span>
              ) : affordable ? (
                <button className="btn-primary">PURCHASE</button>
              ) : (
                <span className="px-6 py-2 border-brutal bg-muted text-muted-foreground font-mono">
                  INSUFFICIENT
                </span>
              )}
            </div>

            {locked && (
              <div className="absolute top-4 right-4 rotate-6 border-brutal bg-muted px-3 py-1 font-mono text-xs">
                RESTRICTED
              </div>
            )}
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
            Advanced Features
          </h2>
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
            Normal Features
          </h2>
        </div>
        {renderGrid(normal)}
      </div>

    </div>
  );
}
