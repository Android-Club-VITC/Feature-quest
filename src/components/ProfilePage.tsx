"use client";

import { useQuery } from "@tanstack/react-query";
import { User } from "better-auth";
import { fetchUserTeam } from "@/src/services/FetchUserTeam";
import { PageLayout } from "./layout/PageLayout";
import { TokenIcon } from "./TokenIcon";

const ProfilePage = ({ user }: { user: User }) => {
  const { data: team } = useQuery({
    queryKey: ["userTeam", user.email],
    queryFn: fetchUserTeam,
  });

  const purchasedFeatures = [
    { id: 1, name: "Priority Queue Access", status: "ACTIVE" },
    { id: 2, name: "Hint System Access", status: "ACTIVE" },
    { id: 3, name: "Team Communication Channel", status: "USED" },
  ];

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
            {team?.name || "LOADING..."}
          </h1>

          <div className="grid grid-cols-2 border-brutal bg-background">
            <div className="p-6 border-r-brutal">
              <div className="system-label mb-2">CURRENT BALANCE</div>
              <div className="font-mono text-5xl font-bold text-primary">
                {team?.currentPoints ?? 0}
              </div>
            </div>

            <div className="p-6">
              <div className="system-label mb-2">TOTAL EARNED</div>
              <div className="font-mono text-5xl font-bold text-tertiary">
                {team?.pointsEarned ?? 0}
              </div>
            </div>
          </div>
        </div>

        {/* ================= PURCHASED FEATURES ================= */}
        <div>
          <div className="border-brutal bg-foreground text-background px-6 py-4">
            <h2 className="font-mono text-lg font-bold uppercase">
              Purchased Features
            </h2>
          </div>

          <div className="border-x-brutal border-b-brutal">
            {purchasedFeatures.map((feature, idx) => (
              <div
                key={feature.id}
                className="flex items-center justify-between px-6 py-5 border-b last:border-b-0 bg-background"
              >
                <div className="flex items-center gap-6">
                  <span className="w-9 h-7 flex items-center justify-center bg-secondary text-secondary-foreground font-mono text-sm border-brutal">
                    {String(idx + 1).padStart(2, "0")}
                  </span>

                  <span className="font-mono text-lg font-semibold">
                    {feature.name}
                  </span>
                </div>

                <span
                  className={`px-3 py-1 text-xs font-bold uppercase border-brutal ${
                    feature.status === "ACTIVE"
                      ? "bg-success text-success-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {feature.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* ================= SUMMARY STATS ================= */}
        <div className="grid grid-cols-3 border-brutal">
          <div className="p-6 text-center border-r-brutal bg-secondary/40">
            <div className="font-mono text-4xl font-bold text-success">
              {purchasedFeatures.filter((f) => f.status === "ACTIVE").length}
            </div>
            <div className="system-label mt-2">ACTIVE FEATURES</div>
          </div>

          <div className="p-6 text-center border-r-brutal">
            <div className="font-mono text-4xl font-bold">
              {purchasedFeatures.length}
            </div>
            <div className="system-label mt-2">TOTAL OWNED</div>
          </div>

          <div className="p-6 text-center">
            <div className="font-mono text-4xl font-bold text-accent">
              {team?.solvedQuestions ?? 0}
            </div>
            <div className="system-label mt-2">CHALLENGES SOLVED</div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default ProfilePage;
