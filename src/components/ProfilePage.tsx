"use client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { User } from "better-auth";
import { fetchUserTeam } from "@/src/services/FetchUserTeam";
import { PageLayout } from "./layout/PageLayout";
import { TokenIcon } from "./TokenIcon";

const ProfilePage = ({ user }: { user: User }) => {
  const { data: team, isLoading } = useQuery({
    queryKey: ["userTeam", user.email],
    queryFn: fetchUserTeam,
  });
  const queryClient = useQueryClient();
  const purchasedFeatures = [
    { id: 1, name: "Priority Queue Access", status: "ACTIVE" },
    { id: 2, name: "Hint System Access", status: "ACTIVE" },
    { id: 3, name: "Team Communication Channel", status: "USED" },
  ];
  return (
    <PageLayout watermark="PROFILE" sectionIndex="04">
      <div className="space-y-8">
        {/* Data Slab Header */}
        <div className="data-slab relative overflow-hidden">
          <div className="absolute -right-8 -top-8 opacity-10">
            <TokenIcon size={200} />
          </div>
          <div className="system-label mb-4">TEAM IDENTITY</div>
          <h1 className="font-display text-4xl md:text-5xl font-bold uppercase tracking-tight mb-8">
            {team?.name || "LOADING..."}
          </h1>

          <div className="grid grid-cols-2 gap-0 border-brutal bg-background">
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

        {/* Purchased Features */}
        <div className="space-y-0">
          <div className="border-brutal bg-foreground text-background px-6 py-4">
            <h2 className="font-display text-xl font-bold uppercase">
              Purchased Features
            </h2>
          </div>

          <div className="border-x-brutal border-b-brutal divide-y-brutal">
            {purchasedFeatures.map((feature, idx) => (
              <div
                key={feature.id}
                className="flex items-center justify-between p-6 bg-background"
              >
                <div className="flex items-center gap-6">
                  <span className="section-index w-8 bg-secondary text-secondary-foreground px-2 py-1 text-center">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="font-display text-lg font-semibold">
                    {feature.name}
                  </span>
                </div>
                <span
                  className={`
                    stamp
                    ${
                      feature.status === "ACTIVE"
                        ? "bg-success text-success-foreground border-success"
                        : "border-muted-foreground text-muted-foreground bg-muted/30"
                    }
                  `}
                >
                  {feature.status}
                </span>
              </div>
            ))}
          </div>

          {purchasedFeatures.length === 0 && (
            <div className="border-x-brutal border-b-brutal p-12 text-center">
              <div className="font-mono text-muted-foreground">
                NO FEATURES PURCHASED
              </div>
            </div>
          )}
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-0 border-brutal">
          <div className="p-6 border-r-brutal text-center bg-surface-highlight">
            <div className="font-mono text-4xl font-bold text-success">
              {purchasedFeatures.filter((f) => f.status === "ACTIVE").length}
            </div>
            <div className="system-label mt-2">ACTIVE FEATURES</div>
          </div>
          <div className="p-6 border-r-brutal text-center">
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
