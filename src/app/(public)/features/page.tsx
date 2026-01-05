"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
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

interface Feature {
  id: string;
  feature: string;
  owningTeam: string | null;
  initialPrice: number;
  biddedPrice?: number;
  status: "bidding" | "owned" | "not_released";
  createdAt: string;
  updatedAt: string;
}

export default function PublicFeaturesPage() {
  const { data: featuresData, isLoading } = useQuery({
    queryKey: ["public-features"],
    queryFn: async () => {
      const response = await fetch("/api/features");
      if (!response.ok) {
        throw new Error("Failed to fetch features");
      }
      return response.json();
    },
  });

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
    <div className="container mx-auto py-8 px-4">
      <div className="space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Features</h1>
          <p className="text-muted-foreground text-lg">
            Explore all available features and their current status
          </p>
        </div>

        <Card className="shadow-lg">
          <CardHeader className="pb-6">
            <CardTitle className="text-xl">All Features</CardTitle>
            <CardDescription>
              Browse all features in the system. Features can be in bidding,
              owned, or not yet released.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className="flex items-center space-x-4 p-4 border rounded-lg"
                  >
                    <Skeleton className="h-4 w-[250px]" />
                    <Skeleton className="h-4 w-[100px]" />
                    <Skeleton className="h-6 w-[80px] rounded-full" />
                    <Skeleton className="h-4 w-[150px]" />
                    <Skeleton className="h-4 w-[120px]" />
                  </div>
                ))}
              </div>
            ) : featuresData?.features?.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground text-lg">
                  No features available yet.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-b-2">
                      <TableHead className="font-semibold">Feature</TableHead>
                      <TableHead className="font-semibold">
                        Initial Price
                      </TableHead>
                      <TableHead className="font-semibold">
                        Bidded Price
                      </TableHead>
                      <TableHead className="font-semibold">Status</TableHead>
                      <TableHead className="font-semibold">
                        Owning Team
                      </TableHead>
                      <TableHead className="font-semibold">Created</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {featuresData.features.map((feature: Feature) => (
                      <TableRow
                        key={feature.id}
                        className="hover:bg-muted/50 transition-colors"
                      >
                        <TableCell className="font-medium">
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 rounded-full bg-primary"></div>
                            <span>{feature.feature}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="font-mono text-sm bg-muted px-2 py-1 rounded">
                            {feature.initialPrice} pts
                          </span>
                        </TableCell>
                        <TableCell>
                          {feature.biddedPrice ? (
                            <span className="font-mono text-sm bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300 px-2 py-1 rounded">
                              {feature.biddedPrice} pts
                            </span>
                          ) : (
                            <span className="text-muted-foreground">N/A</span>
                          )}
                        </TableCell>
                        <TableCell>{getStatusBadge(feature.status)}</TableCell>
                        <TableCell>
                          {feature.owningTeam ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                              {feature.owningTeam}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">None</span>
                          )}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {new Date(feature.createdAt).toLocaleDateString(
                            "en-US",
                            {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            }
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
