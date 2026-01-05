import React from "react";
import Link from "next/link";
import { Button } from "@/src/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";

const HomePage = () => {
  return (
    <div className="min-h-screen bg-linear-to-br from-background via-muted to-accent/10 dark:from-background dark:via-muted dark:to-accent/10">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6">
            Welcome to{" "}
            <span className="bg-linear-to-r from-primary to-accent bg-clip-text text-transparent">
              Feature Quest
            </span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Play exciting games to earn points, bid on amazing features, and
            build exclusive apps!
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 justify-center max-w-4xl mx-auto">
            <Link href="/signin">
              <Button size="lg" className="w-full">
                Sign In
              </Button>
            </Link>
            <Link href="/challenges">
              <Button size="lg" variant="outline" className="w-full">
                Play Games
              </Button>
            </Link>
            <Link href="/leaderboard">
              <Button size="lg" variant="outline" className="w-full">
                Leaderboard
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button size="lg" variant="outline" className="w-full">
                Dashboard
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Play Games</CardTitle>
              <CardDescription>
                Engage in fun and challenging games to earn points.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Dive into exciting challenges and accumulate points with every
                win.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Earn Points</CardTitle>
              <CardDescription>
                Accumulate points through gameplay and achievements.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                The more you play, the more points you earn. Climb the ranks!
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Bid for Features</CardTitle>
              <CardDescription>
                Use your hard-earned points to bid on exclusive features.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Participate in auctions for amazing features and upgrades.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Build Apps</CardTitle>
              <CardDescription>
                Build exclusive apps using the features you&apos;ve bidded on.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Unlock premium features through bidding and create your own
                amazing apps.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Leaderboard</CardTitle>
              <CardDescription>
                Check your ranking among top players.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                See how you stack up against other players and aim for the top.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Profile</CardTitle>
              <CardDescription>
                Manage your account and track your progress.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Update your profile, view stats, and customize your experience.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="mt-16 text-center">
          <h2 className="text-3xl font-bold mb-8 text-foreground">
            How It Works
          </h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="flex flex-col items-center">
              <div className="text-4xl font-bold text-primary mb-4">1</div>
              <h3 className="text-xl font-semibold mb-2">Play Games</h3>
              <p className="text-muted-foreground">
                Engage in exciting challenges and earn points with every win.
              </p>
            </div>
            <div className="flex flex-col items-center">
              <div className="text-4xl font-bold text-primary mb-4">2</div>
              <h3 className="text-xl font-semibold mb-2">Bid on Features</h3>
              <p className="text-muted-foreground">
                Use your points to bid on exclusive and innovative features.
              </p>
            </div>
            <div className="flex flex-col items-center">
              <div className="text-4xl font-bold text-primary mb-4">3</div>
              <h3 className="text-xl font-semibold mb-2">Build Apps</h3>
              <p className="text-muted-foreground">
                Create amazing apps using the features you&apos;ve successfully
                bidded on.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-16 text-center">
          <h2 className="text-3xl font-bold mb-8 text-foreground">
            Ready to Start Your Quest?
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join thousands of users building the future of apps through gaming
            and innovation.
          </p>
          <Link href="/signin">
            <Button size="lg" className="px-8">
              Get Started
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
