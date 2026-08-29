import type { z } from "zod";

import { isWin, type GameId, type recordInput } from "./games-scores";
import { CONFIG_KEY_GAME_WEIGHTS, parseGameWeights, weightFor } from "./platform-config";


export type GameResultRow = {
  id: string;
  game_id: string;
  score: number;
  rounds: number;
  correct: number;
  best_streak: number;
  won: boolean;
  duration_ms: number;
  created_at: string;
};

export type GameLeaderboardRow = {
  user_id: string;
  username: string;
  display_name: string;
  best_score: number;
  plays: number;
  wins: number;
  losses: number;
  best_streak: number;
};

/**
 * Trusted arcade recording: the win/loss verdict is derived server-side from
 * rounds/correct, and the score is weighted then clamped with the admin-managed
 * per-game weighting so a crafted client call cannot inject an unreachable entry.
 */
export async function recordResult(
  userId: string,
  data: z.infer<typeof recordInput>,
): Promise<GameResultRow> {
  const correct = Math.min(data.correct, data.rounds);
  const bestStreak = Math.min(data.bestStreak, data.rounds);

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  const { data: cfg } = await supabaseAdmin
    .from("platform_config")
    .select("value")
    .eq("key", CONFIG_KEY_GAME_WEIGHTS)
    .maybeSingle();
  const weight = weightFor(parseGameWeights(cfg?.value), data.gameId);
  const score = Math.min(
    Math.round(data.score * weight.multiplier),
    data.rounds * weight.maxPerRound,
  );
  const { data: row, error } = await supabaseAdmin
    .from("game_results")
    .insert({
      user_id: userId,
      game_id: data.gameId,
      score,
      rounds: data.rounds,
      correct,
      best_streak: bestStreak,
      won: isWin(correct, data.rounds),
      duration_ms: data.durationMs,
    })
    .select("id, game_id, score, rounds, correct, best_streak, won, duration_ms, created_at")
    .single();

  if (error) throw new Error(error.message);
  return row as GameResultRow;
}

export async function fetchGameLeaderboard(
  gameId: GameId,
  limit: number,
): Promise<GameLeaderboardRow[]> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("game_leaderboard_stats")
    .select("user_id, username, display_name, best_score, plays, wins, losses, best_streak")
    .eq("game_id", gameId)
    .order("best_score", { ascending: false })
    .order("wins", { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);

  return (data ?? []).map((r) => ({
    user_id: r.user_id ?? "",
    username: r.username ?? "",
    display_name: r.display_name ?? "",
    best_score: r.best_score ?? 0,
    plays: r.plays ?? 0,
    wins: r.wins ?? 0,
    losses: r.losses ?? 0,
    best_streak: r.best_streak ?? 0,
  }));
}

export type MyGameStats = {
  game_id: string;
  best_score: number;
  plays: number;
  wins: number;
  losses: number;
};

export async function fetchMyGameStats(userId: string): Promise<MyGameStats[]> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("game_leaderboard_stats")
    .select("game_id, best_score, plays, wins, losses")
    .eq("user_id", userId);

  if (error) throw new Error(error.message);

  return (data ?? []).map((r) => ({
    game_id: r.game_id ?? "",
    best_score: r.best_score ?? 0,
    plays: r.plays ?? 0,
    wins: r.wins ?? 0,
    losses: r.losses ?? 0,
  }));
}
