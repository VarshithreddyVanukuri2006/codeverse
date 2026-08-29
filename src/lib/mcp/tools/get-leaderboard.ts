import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { fetchLeaderboard } from "@/lib/leaderboard.server";

export default defineTool({
  name: "get_leaderboard",
  title: "Get the leaderboard",
  description: "Return the top-ranked CodeVerse members by points, with solved counts per difficulty.",
  inputSchema: { limit: z.number().int().min(1).max(50).default(10).describe("How many ranks to return.") },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ limit }) => {
    try {
      const rows = (await fetchLeaderboard(limit ?? 10)).map(({ user_id: _id, ...row }, i) => ({
        rank: i + 1,
        ...row,
      }));
      return {
        content: [{ type: "text", text: JSON.stringify(rows, null, 2) }],
        structuredContent: { leaderboard: rows },
      };
    } catch (e) {
      return { content: [{ type: "text", text: (e as Error).message }], isError: true };
    }
  },
});
