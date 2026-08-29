import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Crown, Trophy } from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { getGameLeaderboard, getMyGameStats } from "@/lib/games-scores.functions";
import type { GameId } from "@/lib/games-scores";
import { cn } from "@/lib/utils";

export function GameLeaderboard({
  gameId,
  gameName,
  refreshKey,
}: {
  gameId: GameId;
  gameName: string;
  refreshKey: number;
}) {
  const { user } = useAuth();
  const fetchBoard = useServerFn(getGameLeaderboard);
  const fetchMine = useServerFn(getMyGameStats);

  const board = useQuery({
    queryKey: ["game-leaderboard", gameId, refreshKey],
    queryFn: () => fetchBoard({ data: { gameId, limit: 10 } }),
  });

  const mine = useQuery({
    queryKey: ["game-my-stats", gameId, refreshKey, user?.id ?? "anon"],
    queryFn: () => fetchMine({}),
    enabled: Boolean(user),
  });

  const myRow = mine.data?.find((r) => r.game_id === gameId);
  const rows = board.data ?? [];

  return (
    <section className="mt-6 rounded-xl border border-border/60 bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-mono text-sm font-bold">
          <Trophy className="size-4 text-accent" />
          {gameName} — global leaderboard
        </h2>
        {myRow ? (
          <span className="font-mono text-xs text-muted-foreground">
            You: best {myRow.best_score} · {myRow.wins}W / {myRow.losses}L over {myRow.plays} runs
          </span>
        ) : (
          <span className="font-mono text-xs text-muted-foreground">
            {user ? "No runs yet — play a round" : "Sign in to record your scores"}
          </span>
        )}
      </div>

      {board.isPending ? (
        <p className="mt-4 text-sm text-muted-foreground">Loading rankings…</p>
      ) : rows.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">
          No scores recorded yet. Finish a run and claim rank #1.
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                <th className="pb-2">#</th>
                <th className="pb-2">Player</th>
                <th className="pb-2 text-right">Best</th>
                <th className="pb-2 text-right">W / L</th>
                <th className="pb-2 text-right">Win rate</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => {
                const total = r.wins + r.losses;
                const rate = total ? Math.round((r.wins / total) * 100) : 0;
                return (
                  <tr
                    key={r.user_id}
                    className={cn(
                      "border-t border-border/40",
                      r.user_id === user?.id && "bg-primary/5",
                    )}
                  >
                    <td className="py-2 font-mono text-xs text-muted-foreground">
                      {i === 0 ? <Crown className="size-4 text-accent" /> : i + 1}
                    </td>
                    <td className="py-2 font-mono">{r.display_name || r.username}</td>
                    <td className="py-2 text-right font-mono">{r.best_score}</td>
                    <td className="py-2 text-right font-mono text-muted-foreground">
                      {r.wins} / {r.losses}
                    </td>
                    <td className="py-2 text-right font-mono text-primary">{rate}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
