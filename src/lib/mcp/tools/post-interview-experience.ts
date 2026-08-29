import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "post_interview_experience",
  title: "Post an interview experience",
  description: "Publish a new interview-experience write-up authored by the signed-in member.",
  inputSchema: {
    title: z.string().trim().min(4).describe("Post title."),
    company: z.string().trim().min(1).describe("Company the interview was with."),
    role: z.string().trim().default("").describe("Role interviewed for."),
    outcome: z.enum(["Selected", "Rejected", "Pending"]).default("Pending").describe("Final outcome."),
    difficulty: z.enum(["Easy", "Medium", "Hard"]).default("Medium").describe("Overall difficulty."),
    rounds: z.number().int().min(1).max(20).default(1).describe("Number of interview rounds."),
    tags: z.array(z.string()).max(10).default([]).describe("Topic tags."),
    content: z.string().trim().min(20).describe("The write-up body, in markdown or plain text."),
  },
  annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  handler: async (input, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Not authenticated" }], isError: true };
    }
    const supabase = supabaseForUser(ctx);
    const { data, error } = await supabase
      .from("interview_blogs")
      .insert({
        author_id: ctx.getUserId(),
        title: input.title,
        company: input.company,
        role: input.role ?? "",
        outcome: input.outcome ?? "Pending",
        difficulty: input.difficulty ?? "Medium",
        rounds: input.rounds ?? 1,
        tags: input.tags ?? [],
        content: input.content,
      })
      .select("id, title, company, outcome, created_at")
      .single();

    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    return {
      content: [{ type: "text", text: `Published "${data.title}" (id ${data.id}).` }],
      structuredContent: { post: data },
    };
  },
});
