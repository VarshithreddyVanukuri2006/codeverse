import { supabaseAdmin } from "@/integrations/supabase/client.server";

export type LeaderboardRow = {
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

/**
 * Aggregated public ranking only. Raw submissions (code, verdicts) are never
 * exposed here — the leaderboard view returns per-user totals.
 */
export async function fetchLeaderboard(limit: number): Promise<LeaderboardRow[]> {
  const { data, error } = await supabaseAdmin
    .from("leaderboard_stats")
    .select(
      "user_id, username, display_name, company, points, solved, easy_solved, medium_solved, hard_solved",
    )
    .order("points", { ascending: false })
    .order("solved", { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);

  return (data ?? []).map((row) => ({
    user_id: row.user_id ?? "",
    username: row.username ?? "",
    display_name: row.display_name ?? "",
    company: row.company ?? "",
    points: row.points ?? 0,
    solved: row.solved ?? 0,
    easy_solved: row.easy_solved ?? 0,
    medium_solved: row.medium_solved ?? 0,
    hard_solved: row.hard_solved ?? 0,
  }));
}
