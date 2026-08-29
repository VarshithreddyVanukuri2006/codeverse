import { z } from "zod";

import { GAME_IDS, type GameId } from "./games-scores";
import { TIERS, type Tier } from "./tiers";

/** Admin-editable tier: the id is free-form so new tiers can be added at runtime. */
export type EditableTier = Omit<Tier, "id"> & { id: string };

export const CONFIG_KEY_TIERS = "tier_ladder";
export const CONFIG_KEY_GAME_WEIGHTS = "game_weights";

export const tierSchema = z.object({
  id: z.string().min(1).max(40),
  name: z.string().min(1).max(60),
  minPoints: z.number().int().min(0).max(1_000_000),
  color: z.string().min(1).max(60),
  blurb: z.string().max(400),
  perks: z.array(z.string().min(1).max(200)).max(20),
});

export const tierLadderSchema = z.array(tierSchema).min(1).max(20);

export const gameDifficulties = ["easy", "medium", "hard", "expert"] as const;
export type GameDifficulty = (typeof gameDifficulties)[number];

export const gameWeightSchema = z.object({
  difficulty: z.enum(gameDifficulties),
  multiplier: z.number().min(0.1).max(10),
  maxPerRound: z.number().int().min(1).max(2000),
});

export type GameWeight = z.infer<typeof gameWeightSchema>;

export const gameWeightsSchema = z.record(z.enum(GAME_IDS), gameWeightSchema);
export type GameWeights = Record<GameId, GameWeight>;

export const DEFAULT_GAME_WEIGHTS: GameWeights = {
  bigo: { difficulty: "medium", multiplier: 1, maxPerRound: 200 },
  trace: { difficulty: "medium", multiplier: 1, maxPerRound: 200 },
  bug: { difficulty: "easy", multiplier: 1, maxPerRound: 200 },
  scramble: { difficulty: "hard", multiplier: 1.2, maxPerRound: 200 },
  regex: { difficulty: "hard", multiplier: 1.2, maxPerRound: 200 },
  ds: { difficulty: "medium", multiplier: 1, maxPerRound: 200 },
  bits: { difficulty: "expert", multiplier: 1.4, maxPerRound: 200 },
  sprint: { difficulty: "easy", multiplier: 0.8, maxPerRound: 200 },
  binary: { difficulty: "medium", multiplier: 1, maxPerRound: 200 },
};

export const DEFAULT_TIER_LADDER: EditableTier[] = TIERS;

/** Sorted low → high so tier lookups stay correct after an admin edit. */
export function normaliseLadder(ladder: EditableTier[]): EditableTier[] {
  return [...ladder].sort((a, b) => a.minPoints - b.minPoints);
}

export function parseLadder(value: unknown): EditableTier[] {
  const parsed = tierLadderSchema.safeParse(value);
  if (!parsed.success) return DEFAULT_TIER_LADDER;
  return normaliseLadder(parsed.data as EditableTier[]);
}

export function parseGameWeights(value: unknown): GameWeights {
  const parsed = gameWeightsSchema.safeParse(value);
  if (!parsed.success) return DEFAULT_GAME_WEIGHTS;
  return { ...DEFAULT_GAME_WEIGHTS, ...(parsed.data as Partial<GameWeights>) };
}

export function weightFor(weights: GameWeights, gameId: GameId): GameWeight {
  return weights[gameId] ?? DEFAULT_GAME_WEIGHTS[gameId];
}

export const GAME_LABELS: Record<GameId, string> = {
  bigo: "Big-O Blitz",
  trace: "Trace It",
  bug: "Bug Hunt",
  scramble: "Code Scramble",
  regex: "Regex Ranger",
  ds: "Data Structure Duel",
  bits: "Bitwise Boss",
  sprint: "Syntax Sprint",
  binary: "Binary Blitz",
};
