import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Crown, Lock, Sparkles, Trophy } from "lucide-react";

import { SiteHeader } from "@/components/SiteHeader";
import { VerseAgent } from "@/components/VerseAgent";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { usePlatformConfig } from "@/hooks/usePlatformConfig";
import { TIERS as TIERS_FALLBACK, askVerse, tierCoachPrompt, tierProgress, type TierStats } from "@/lib/tiers";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/tier")({
  head: () => {
    const title = "Coder tiers & perks — climb the ranks | CodeVerse";
    const description =
      "Earn points from judged submissions and climb six CodeVerse tiers, from Bronze Coder to Legend of the Verse. Each tier unlocks real perks, and Verse AI builds the plan that gets you there.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: TierPage,
});

function TierPage() {
  const { user, profile } = useAuth();
  const { data: platform } = usePlatformConfig();
  const ladder = platform?.ladder ?? TIERS_FALLBACK;

  const { data: stats } = useQuery({
    queryKey: ["tier-stats", user?.id],
    enabled: !!user,
    queryFn: async (): Promise<TierStats> => {
      const { data, error } = await supabase
        .from("submissions")
        .select("problem_slug, difficulty, verdict, points")
        .eq("user_id", user!.id);
      if (error) throw new Error(error.message);

      const best = new Map<string, { difficulty: string; points: number }>();
      for (const s of data ?? []) {
        if (s.verdict !== "Accepted") continue;
        const prev = best.get(s.problem_slug);
        if (!prev || (s.points ?? 0) > prev.points) {
          best.set(s.problem_slug, { difficulty: s.difficulty ?? "", points: s.points ?? 0 });
        }
      }
      const rows = [...best.values()];
      const count = (d: string) => rows.filter((r) => r.difficulty.toLowerCase() === d).length;
      return {
        points: rows.reduce((a, r) => a + r.points, 0),
        solved: rows.length,
        easy: count("easy"),
        medium: count("medium"),
        hard: count("hard"),
      };
    },
  });

  const current: TierStats = stats ?? { points: 0, solved: 0, easy: 0, medium: 0, hard: 0 };
  const { tier, next, pointsToNext, percent } = tierProgress(current.points, ladder);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <main className="mx-auto max-w-4xl px-4 py-12">
        <header className="max-w-2xl animate-fade-up">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">Progression</p>
          <h1 className="mt-3 flex items-center gap-3 text-4xl font-bold tracking-tight">
            <Trophy className="size-8 text-accent" />
            Coder tiers
          </h1>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Every judged submission earns points weighted by difficulty. Points become tiers, and
            tiers unlock real perks across CodeVerse. Verse AI reads your profile and tells you
            exactly what to solve next.
          </p>
        </header>

        {user ? (
          <section className="mt-8 rounded-xl border border-primary/30 bg-card p-6 animate-fade-up">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                  {profile?.display_name || profile?.username || "Your rank"}
                </p>
                <p className={cn("mt-1 flex items-center gap-2 text-2xl font-bold", tier.color)}>
                  <Crown className="size-6" />
                  {tier.name}
                </p>
              </div>
              <div className="text-right font-mono text-sm">
                <p className="text-2xl font-bold text-foreground">{current.points}</p>
                <p className="text-xs text-muted-foreground">points · {current.solved} solved</p>
              </div>
            </div>

            <div className="mt-5">
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-700"
                  style={{ width: `${percent}%` }}
                />
              </div>
              <p className="mt-2 font-mono text-xs text-muted-foreground">
                {next
                  ? `${pointsToNext} points to ${next.name}`
                  : "Top tier reached — you are a Legend of the Verse."}
              </p>
            </div>

            <p className="mt-4 text-sm text-foreground/90">{tier.blurb}</p>

            <div className="mt-4 grid gap-2 font-mono text-xs sm:grid-cols-3">
              <span className="rounded-md border border-border/60 px-3 py-2">Easy {current.easy}</span>
              <span className="rounded-md border border-border/60 px-3 py-2">Medium {current.medium}</span>
              <span className="rounded-md border border-border/60 px-3 py-2">Hard {current.hard}</span>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <Button variant="hero" onClick={() => askVerse(tierCoachPrompt(current, ladder))}>
                <Sparkles className="size-4" /> Ask Verse how to reach the next tier
              </Button>
              <Button variant="outline" asChild>
                <Link to="/problems">Solve a problem</Link>
              </Button>
            </div>
          </section>
        ) : (
          <section className="mt-8 rounded-xl border border-border/60 bg-card p-6 text-sm text-muted-foreground animate-fade-up">
            <Link to="/auth" search={{ next: "/tier" }} className="text-primary hover:underline">
              Sign in
            </Link>{" "}
            to see your tier, your progress bar and a personalised climb plan from Verse AI.
          </section>
        )}

        <h2 className="mt-12 text-lg font-semibold">All tiers and perks</h2>
        <div className="mt-4 space-y-3">
          {ladder.map((t) => {
            const reached = current.points >= t.minPoints && !!user;
            return (
              <div
                key={t.id}
                className={cn(
                  "card-interactive rounded-xl border p-5",
                  t.id === tier.id && user
                    ? "border-primary bg-primary/5"
                    : "border-border/60 bg-card",
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className={cn("flex items-center gap-2 font-mono text-base font-bold", t.color)}>
                    {reached ? <Crown className="size-4" /> : <Lock className="size-4 opacity-60" />}
                    {t.name}
                  </p>
                  <span className="font-mono text-xs text-muted-foreground">
                    {t.minPoints}+ points
                  </span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{t.blurb}</p>
                <ul className="mt-3 grid gap-1 text-sm sm:grid-cols-2">
                  {t.perks.map((p) => (
                    <li key={p} className="text-foreground/90">
                      · {p}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <p className="mt-8 text-sm text-muted-foreground">
          Points come from the AI Judge only — difficulty-weighted, server-side, and impossible to
          fake. Warm up in the{" "}
          <Link to="/games" className="text-primary underline-offset-4 hover:underline">
            arcade
          </Link>{" "}
          then bank real points on{" "}
          <Link to="/problems" className="text-primary underline-offset-4 hover:underline">
            problems
          </Link>
          .
        </p>
      </main>

      <VerseAgent context={`Coder tier page. Member tier: ${tier.name}, ${current.points} points, ${current.solved} solved.`} />
    </div>
  );
}
