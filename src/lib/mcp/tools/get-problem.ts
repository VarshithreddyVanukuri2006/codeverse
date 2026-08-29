import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { problems } from "@/lib/problems";

export default defineTool({
  name: "get_problem",
  title: "Get a coding problem",
  description: "Fetch the full statement, constraints, samples and starter code for one CodeVerse problem by slug.",
  inputSchema: { slug: z.string().min(1).describe("Problem slug, e.g. two-sum.") },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ slug }) => {
    const problem = problems.find((p) => p.slug === slug);
    if (!problem) throw new ToolError(`No problem found with slug "${slug}".`);

    const payload = {
      slug: problem.slug,
      title: problem.title,
      difficulty: problem.difficulty,
      tags: problem.tags,
      statement: problem.statement,
      constraints: problem.constraints,
      sampleInput: problem.sampleInput,
      sampleOutput: problem.sampleOutput,
      publicTests: problem.tests.filter((t) => !t.hidden),
      starter: problem.starter,
    };

    return {
      content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
      structuredContent: { problem: payload },
    };
  },
});
