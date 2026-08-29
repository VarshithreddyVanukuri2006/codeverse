import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { problems } from "@/lib/problems";

export default defineTool({
  name: "list_problems",
  title: "List coding problems",
  description: "List CodeVerse coding problems, optionally filtered by difficulty, tag or search text.",
  inputSchema: {
    difficulty: z.enum(["Easy", "Medium", "Hard"]).optional().describe("Filter by difficulty."),
    tag: z.string().optional().describe("Filter by topic tag, e.g. Array."),
    search: z.string().optional().describe("Case-insensitive title search."),
    limit: z.number().int().min(1).max(100).default(25).describe("Max problems to return."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ difficulty, tag, search, limit }) => {
    const rows = problems
      .filter((p) => (difficulty ? p.difficulty === difficulty : true))
      .filter((p) => (tag ? p.tags.some((t) => t.toLowerCase() === tag.toLowerCase()) : true))
      .filter((p) => (search ? p.title.toLowerCase().includes(search.toLowerCase()) : true))
      .slice(0, limit ?? 25)
      .map((p) => ({
        slug: p.slug,
        title: p.title,
        difficulty: p.difficulty,
        tags: p.tags,
        acceptance: p.acceptance,
      }));

    return {
      content: [{ type: "text", text: JSON.stringify(rows, null, 2) }],
      structuredContent: { problems: rows, count: rows.length },
    };
  },
});
