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
  const { data: featuresData, isLoading } = useQuery({
    queryKey: ["team-features"],
    queryFn: async () => {
      const response = await fetch("/api/features/my-team");
      if (!response.ok) {
        throw new Error("Failed to fetch team features");
      }
      return response.json();
    },
  });

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Welcome back!</CardTitle>
          </CardHeader>
          <CardContent>
            <p>You are successfully logged in.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Team Features</CardTitle>
            <CardDescription>Features owned by your team</CardDescription>
          </CardHeader>
          <CardContent>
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
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc list-inside">
              <li>
                <a href="/profile" className="text-primary hover:underline">
                  View Profile
                </a>
              </li>
              <li>
                <a
                  href="/private/challenges"
                  className="text-primary hover:underline"
                >
                  View Challenges
                </a>
              </li>
              <li>
                <a
                  href="/auth/signout"
                  className="text-primary hover:underline"
                >
                  Sign Out
                </a>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
