export type TierId = "bronze" | "silver" | "gold" | "platinum" | "diamond" | "legend";

export type Tier = {
  id: string;
  name: string;
  minPoints: number;
  color: string;
  blurb: string;
  perks: string[];
};

/** Ordered low → high. A member's tier is the highest tier whose minPoints they meet. */
export const TIERS: Tier[] = [
  {
    id: "bronze",
    name: "Bronze Coder",
    minPoints: 0,
    color: "text-amber-600",
    blurb: "You've joined the verse. Build the daily habit first — consistency beats intensity.",
    perks: [
      "Unlimited Verse AI hints and debugging chat",
      "AI Judge feedback on every submission",
      "Arcade games and the full learning path",
    ],
  },
  {
    id: "silver",
    name: "Silver Solver",
    minPoints: 250,
    color: "text-slate-300",
    blurb: "Patterns are clicking. Time to stop brute-forcing and start recognising templates.",
    perks: [
      "Everything in Bronze",
      "AI Notes + flashcards saved to your library",
      "Post doubt bounties to the community",
      "Silver badge next to your name on the leaderboard",
    ],
  },
  {
    id: "gold",
    name: "Gold Architect",
    minPoints: 750,
    color: "text-yellow-400",
    blurb: "You can design solutions, not just find them. Push into mediums and hards weekly.",
    perks: [
      "Everything in Silver",
      "Runtime Visualizer step-through on every problem",
      "AI mock-interview follow-up questions",
      "Publish interview experiences to the blog feed",
    ],
  },
  {
    id: "platinum",
    name: "Platinum Engineer",
    minPoints: 1750,
    color: "text-cyan-300",
    blurb: "Interview-ready. Now optimise for speed, clarity and communication under pressure.",
    perks: [
      "Everything in Gold",
      "Priority ranking in the referral board",
      "Personalised LinkedIn-aware AI roadmap refreshes",
      "Create and moderate your own community group",
    ],
  },
  {
    id: "diamond",
    name: "Diamond Strategist",
    minPoints: 3500,
    color: "text-sky-300",
    blurb: "Top-percentile. Depth in hard topics and consistent hard-problem throughput.",
    perks: [
      "Everything in Platinum",
      "Featured profile on the leaderboard front page",
      "Double points on hard-problem streaks",
      "Verse AI long-form system-design coaching",
    ],
  },
  {
    id: "legend",
    name: "Legend of the Verse",
    minPoints: 6000,
    color: "text-fuchsia-400",
    blurb: "You set the bar. Teach, mentor and ship — the fastest way to stay sharp.",
    perks: [
      "Everything in Diamond",
      "Legend flair across chat, blogs and bounties",
      "Can answer bounties for double payout",
      "Early access to new CodeVerse features",
    ],
  },
];

export type TierStats = {
  points: number;
  solved: number;
  easy: number;
  medium: number;
  hard: number;
};

export type TierProgress = {
  tier: Tier;
  next: Tier | null;
  pointsToNext: number;
  percent: number;
};

export function tierFor(points: number, ladder: Tier[] = TIERS): Tier {
  const list = ladder.length ? ladder : TIERS;
  let current = list[0]!;
  for (const t of list) if (points >= t.minPoints) current = t;
  return current;
}

export function tierProgress(points: number, ladder: Tier[] = TIERS): TierProgress {
  const list = ladder.length ? ladder : TIERS;
  const tier = tierFor(points, list);
  const idx = list.findIndex((t) => t.id === tier.id);
  const next = list[idx + 1] ?? null;
  if (!next) return { tier, next: null, pointsToNext: 0, percent: 100 };
  const span = next.minPoints - tier.minPoints;
  const done = points - tier.minPoints;
  return {
    tier,
    next,
    pointsToNext: Math.max(0, next.minPoints - points),
    percent: Math.max(0, Math.min(100, Math.round((done / span) * 100))),
  };
}

/** Prompt Verse uses to coach a member from their current tier to the next one. */
export function tierCoachPrompt(stats: TierStats, ladder: Tier[] = TIERS): string {
  const { tier, next, pointsToNext } = tierProgress(stats.points, ladder);
  if (!next) {
    return `I'm ${tier.name} on CodeVerse (${stats.points} points, ${stats.solved} problems solved: ${stats.easy} easy, ${stats.medium} medium, ${stats.hard} hard). I'm at the top tier — give me a plan to stay sharp: hard-problem themes, system design practice and how to mentor others.`;
  }
  return `I'm ${tier.name} on CodeVerse with ${stats.points} points and ${stats.solved} solved problems (${stats.easy} easy, ${stats.medium} medium, ${stats.hard} hard). I need ${pointsToNext} more points to reach ${next.name}. Give me a concrete week-by-week plan to get there: which topics and difficulties to grind, how many problems per week, which mistakes to avoid, and what unlocks at ${next.name}. Keep it short and actionable.`;
}

/** Fired to open the Verse AI assistant with a question already asked. */
export const VERSE_ASK_EVENT = "verse:ask";

export function askVerse(prompt: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(VERSE_ASK_EVENT, { detail: prompt }));
}
