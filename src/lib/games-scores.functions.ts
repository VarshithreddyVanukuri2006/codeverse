import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { GAME_IDS, recordInput } from "./games-scores";

export const recordGameResult = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => recordInput.parse(data))
  .handler(async ({ data, context }) => {
    const { recordResult } = await import("./games-scores.server");
    return await recordResult(context.userId, data);
  });

export const getGameLeaderboard = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) =>
    z
      .object({ gameId: z.enum(GAME_IDS), limit: z.number().int().min(1).max(50).default(10) })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const { fetchGameLeaderboard } = await import("./games-scores.server");
    return await fetchGameLeaderboard(data.gameId, data.limit);
  });

export const getMyGameStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { fetchMyGameStats } = await import("./games-scores.server");
    return await fetchMyGameStats(context.userId);
  });
