"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import { Badge } from "@/src/components/ui/badge";
import { Skeleton } from "@/src/components/ui/skeleton";
import { authClient } from "@/src/lib/auth-client";

interface Feature {
  id: string;
  feature: string;
  type: "advanced" | "normal";
  initialPrice: number;
  biddedPrice?: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export default function DashboardPage() {
  const { data: session } = authClient.useSession();
  const user = session?.user;

  const { data: featuresData, isLoading } = useQuery({
    queryKey: ["team-features"],
    queryFn: async () => {
      const response = await fetch("/api/features/my-team");
      if (!response.ok) {
        throw new Error("Failed to fetch team features");
      }
      return response.json();
    },
    enabled: !!user,
  });

  return (
    <div className="min-h-screen bg-background px-6 py-10 relative">
      {/* Decorative background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-24 right-10 w-40 h-40 bg-primary/10 border-brutal -rotate-12" />
        <div className="absolute bottom-24 left-20 w-32 h-32 bg-secondary/40 border-brutal rotate-6" />
        <div className="absolute top-1/2 left-1/3 w-20 h-20 bg-accent/15 border-brutal rotate-12" />
      </div>

      {/* Section Divider */}
      <div className="mb-10 pb-4 relative z-10">
        <h1 className="text-4xl font-mono uppercase tracking-tight">
          Dashboard
        </h1>
      </div>

      {user && (
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 relative z-10">
          {/* Welcome Card */}
          <Card className="border-brutal bg-background relative">
            <div className="absolute inset-0 bg-white/10 -z-10 translate-x-2 translate-y-2"></div>

            <CardHeader className="border-b-brutal">
              <CardTitle className="font-mono uppercase tracking-widest text-sm">
                Welcome
              </CardTitle>
            </CardHeader>

            <CardContent className="pt-5">
              <p className="text-lg font-semibold">
                Welcome back, {user.name}!
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                You are successfully logged in.
              </p>
            </CardContent>
          </Card>

          {/* Team Features */}
          <Card className="border-brutal bg-background relative">
            <div className="absolute inset-0 bg-white/10 -z-10 translate-x-2 translate-y-2"></div>

            <CardHeader className="border-b-brutal">
              <CardTitle className="font-mono uppercase tracking-widest text-sm">
                Team Features
              </CardTitle>
              <CardDescription>Features owned by your team</CardDescription>
            </CardHeader>

            <CardContent className="pt-5">
              {isLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              ) : featuresData?.features?.length > 0 ? (
                <div className="space-y-2">
                  {featuresData.features.map((feature: Feature) => (
                    <div
                      key={feature.id}
                      className="flex items-center justify-between"
                    >
                      <div>
                        <p className="font-medium">{feature.feature}</p>
                        <p className="text-sm text-muted-foreground">
                          {feature.type} •{" "}
                          {feature.biddedPrice || feature.initialPrice} points
                        </p>
                      </div>
                      <Badge variant="secondary">{feature.status}</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">No features owned yet.</p>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="border-brutal bg-background relative">
            <div className="absolute inset-0 bg-white/10 -z-10 translate-x-2 translate-y-2"></div>

            <CardHeader className="border-b-brutal">
              <CardTitle className="font-mono uppercase tracking-widest text-sm">
                Quick Actions
              </CardTitle>
            </CardHeader>

            <CardContent className="pt-5">
              <ul className="space-y-3 text-sm">
                <li>
                  <a
                    href="/profile"
                    className="underline decoration-2 underline-offset-4 hover:opacity-70"
                  >
                    View Profile
                  </a>
                </li>
                <li>
                  <a
                    href="/private/challenges"
                    className="underline decoration-2 underline-offset-4 hover:opacity-70"
                  >
                    View Challenges
                  </a>
                </li>
                <li>
                  <a
                    href="/auth/signout"
                    className="underline decoration-2 underline-offset-4 hover:opacity-70"
                  >
                    Sign Out
                  </a>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
