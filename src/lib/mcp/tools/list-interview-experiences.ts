import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseAnon } from "../supabase";

export default defineTool({
  name: "list_interview_experiences",
  title: "List interview experiences",
  description: "Browse interview-experience write-ups shared by the community, optionally filtered by company or outcome.",
  inputSchema: {
    company: z.string().optional().describe("Filter by company name (partial match)."),
    outcome: z.enum(["Selected", "Rejected", "Pending"]).optional().describe("Filter by interview outcome."),
    limit: z.number().int().min(1).max(50).default(10).describe("Max posts to return."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ company, outcome, limit }) => {
    const supabase = supabaseAnon();
    let query = supabase
      .from("interview_blogs")
      .select("id, title, company, role, outcome, difficulty, rounds, tags, content, created_at")
      .order("created_at", { ascending: false })
      .limit(limit ?? 10);

    if (company) query = query.ilike("company", `%${company}%`);
    if (outcome) query = query.eq("outcome", outcome);

    const { data, error } = await query;
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };

    const rows = (data ?? []).map((row) => ({
      ...row,
      content: row.content.length > 1500 ? `${row.content.slice(0, 1500)}…` : row.content,
    }));
    return {
      content: [{ type: "text", text: JSON.stringify(rows, null, 2) }],
      structuredContent: { experiences: rows, count: rows.length },
    };
  },
});
