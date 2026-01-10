import Link from "next/link";
import { Button } from "@/src/components/ui/button";
import { PageLayout } from "@/src/components/layout/PageLayout";

export default function HomePage() {
  return (
    <PageLayout watermark="FEATURE QUEST" sectionIndex="00">
      <div className="space-y-12">

        {/* Hero */}
        <div className="border-brutal-thick bg-foreground text-background p-10 relative overflow-hidden">
          <h1 className="text-5xl md:text-6xl font-bold uppercase tracking-tight mb-6">
            Welcome to <span className="text-primary">FeatureQuest</span>
          </h1>
          <p className="text-lg max-w-xl mb-8 opacity-90">
            Play games. Earn points. Bid for power. Build exclusive apps.
          </p>

          <div className="flex flex-wrap gap-4">
            <Link href="/signin">
              <button
                className="border-brutal bg-background text-black px-6 py-3 font-mono font-bold uppercase tracking-wide hover:translate-x-0.5 hover:translate-y-0.5 transition-transform "
              >
                Get Started
              </button>
            </Link>


            <Link href="/challenges">
              <Button className="btn-secondary">Play Games</Button>
            </Link>
            <Link href="/leaderboard">
              <Button className="btn-secondary">Leaderboard</Button>
            </Link>
            <Link href="/dashboard">
              <Button className="btn-secondary">Dashboard</Button>
            </Link>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="grid md:grid-cols-3 gap-0 border-brutal">
          {[
            ["Play Games", "Solve challenges and earn points."],
            ["Earn Points", "Climb ranks and dominate the board."],
            ["Bid for Features", "Spend points to unlock exclusive tools."],
            ["Build Apps", "Turn features into powerful products."],
            ["Leaderboard", "Compete with the best teams."],
            ["Profile", "Track progress and customize identity."],
          ].map(([title, desc], i) => (
            <div key={i} className="p-8 border-r-brutal border-b-brutal">
              <div className="system-label mb-2">{String(i + 1).padStart(2, "0")}</div>
              <h3 className="text-xl font-bold uppercase mb-2">{title}</h3>
              <p className="text-sm opacity-80">{desc}</p>
            </div>
          ))}
        </div>

        {/* How it works */}
        <div className="border-brutal bg-surface-sunken p-10">
          <h2 className="text-3xl font-bold uppercase mb-8">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              ["Play Games", "Solve challenges to earn points."],
              ["Bid on Features", "Spend points on exclusive power."],
              ["Build Apps", "Create products with unlocked features."],
            ].map(([title, desc], i) => (
              <div key={i}>
                <div className="text-5xl font-bold text-primary mb-3">
                  {i + 1}
                </div>
                <h3 className="font-mono uppercase mb-2">{title}</h3>
                <p className="text-sm opacity-80">{desc}</p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </PageLayout>
  );
}
