import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Crown, Medal, Trophy } from "lucide-react";

import { SiteHeader } from "@/components/SiteHeader";
import { VerseAgent } from "@/components/VerseAgent";
import { getLeaderboard } from "@/lib/leaderboard.functions";
import { cn } from "@/lib/utils";


export const Route = createFileRoute("/leaderboard")({
  head: () => ({
    meta: [
      { title: "Leaderboard — CodeVerse" },
      {
        name: "description",
        content:
          "See who is solving the most problems on CodeVerse. Points are awarded per accepted submission by difficulty.",
      },
      { property: "og:title", content: "Leaderboard — CodeVerse" },
      {
        property: "og:description",
        content: "Global CodeVerse ranking by points, problems solved and difficulty split.",
      },
    ],
  }),
  component: LeaderboardPage,
});

type Row = {
  user_id: string;
  username: string;
  display_name: string;
  company: string;
  points: number;
  solved: number;
  easy_solved: number;
  medium_solved: number;
  hard_solved: number;
};

const rankIcon = (i: number) =>
  i === 0 ? (
    <Crown className="size-4 text-accent" />
  ) : i === 1 ? (
    <Trophy className="size-4 text-muted-foreground" />
  ) : i === 2 ? (
    <Medal className="size-4 text-muted-foreground" />
  ) : null;

function LeaderboardPage() {
  const fetchLeaderboard = useServerFn(getLeaderboard);
  const { data, isLoading } = useQuery({
    queryKey: ["leaderboard"],
    queryFn: async () => (await fetchLeaderboard({ data: { limit: 100 } })) as Row[],
  });


  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 py-10">
        <h1 className="text-3xl font-bold tracking-tight">Leaderboard</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Points are awarded per unique accepted problem — Easy 10, Medium 25, Hard 50.
        </p>

        <div className="mt-8 overflow-hidden rounded-xl border border-border">
          <div className="grid grid-cols-[3rem_1fr_repeat(4,4rem)] gap-2 border-b border-border bg-card px-4 py-3 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            <span>#</span>
            <span>Developer</span>
            <span className="text-right">Easy</span>
            <span className="text-right">Med</span>
            <span className="text-right">Hard</span>
            <span className="text-right">Points</span>
          </div>

          {isLoading && <p className="px-4 py-8 text-sm text-muted-foreground">Loading ranks…</p>}

          {!isLoading && (data?.length ?? 0) === 0 && (
            <p className="px-4 py-8 text-sm text-muted-foreground">
              No ranked developers yet.{" "}
              <Link to="/problems" className="text-primary hover:underline">
                Solve a problem
              </Link>{" "}
              to claim rank #1.
            </p>
          )}

          {data?.map((row, i) => (
            <div
              key={row.user_id}
              className={cn(
                "grid grid-cols-[3rem_1fr_repeat(4,4rem)] items-center gap-2 border-b border-border/60 px-4 py-3 text-sm last:border-0",
                i < 3 && "bg-card/60",
              )}
            >
              <span className="flex items-center gap-1 font-mono text-muted-foreground">
                {i + 1} {rankIcon(i)}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-medium">
                  {row.display_name || row.username}
                </span>
                <span className="block truncate font-mono text-xs text-muted-foreground">
                  @{row.username}
                  {row.company ? ` · ${row.company}` : ""}
                </span>
              </span>
              <span className="text-right font-mono text-success">{row.easy_solved}</span>
              <span className="text-right font-mono text-accent">{row.medium_solved}</span>
              <span className="text-right font-mono text-destructive">{row.hard_solved}</span>
              <span className="text-right font-mono font-bold text-primary">{row.points}</span>
            </div>
          ))}
        </div>
      </main>
      <VerseAgent />
    </div>
  );
}
