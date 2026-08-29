import { z } from "zod";

export const GAME_IDS = [
  "bigo",
  "trace",
  "bug",
  "scramble",
  "regex",
  "ds",
  "bits",
  "sprint",
  "binary",
] as const;

export type GameId = (typeof GAME_IDS)[number];

export const recordInput = z.object({
  gameId: z.enum(GAME_IDS),
  score: z.number().int().min(0).max(100000),
  rounds: z.number().int().min(1).max(1000),
  correct: z.number().int().min(0).max(1000),
  bestStreak: z.number().int().min(0).max(1000),
  durationMs: z.number().int().min(0).max(3_600_000),
});

/** A run counts as a win when at least 60% of rounds were answered correctly. */
export function isWin(correct: number, rounds: number): boolean {
  return rounds > 0 && correct / rounds >= 0.6;
}
