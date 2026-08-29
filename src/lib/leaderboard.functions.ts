import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const getLeaderboard = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) =>
    z.object({ limit: z.number().int().min(1).max(100).default(100) }).parse(data ?? {}),
  )
  .handler(async ({ data }) => {
    const { fetchLeaderboard } = await import("./leaderboard.server");
    return await fetchLeaderboard(data.limit);
  });
