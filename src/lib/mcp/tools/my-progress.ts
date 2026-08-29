import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "my_progress",
  title: "My progress",
  description: "Return the signed-in member's profile, points, solved problems and most recent submissions.",
  inputSchema: { limit: z.number().int().min(1).max(50).default(10).describe("Recent submissions to include.") },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ limit }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Not authenticated" }], isError: true };
    }
    const supabase = supabaseForUser(ctx);
    const userId = ctx.getUserId();

    const [profileRes, statsRes, subsRes] = await Promise.all([
      supabase.from("profiles").select("username, display_name, company, bio").eq("id", userId).maybeSingle(),
      supabase.from("leaderboard_stats").select("points, solved, easy_solved, medium_solved, hard_solved").eq("user_id", userId).maybeSingle(),
      supabase
        .from("submissions")
        .select("problem_slug, problem_title, difficulty, language, verdict, score, points, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(limit ?? 10),
    ]);

    const error = profileRes.error ?? statsRes.error ?? subsRes.error;
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };

    const payload = {
      profile: profileRes.data,
      stats: statsRes.data,
      recentSubmissions: subsRes.data ?? [],
    };
    return {
      content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
      structuredContent: payload,
    };
  },
});
