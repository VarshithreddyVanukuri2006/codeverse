import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { interviewQuestions, questionCategories } from "@/lib/interview-questions";

export default defineTool({
  name: "list_interview_questions",
  title: "List interview questions",
  description: "Search CodeVerse's interview question bank by category, seniority level, company or free text.",
  inputSchema: {
    category: z.enum(questionCategories as [string, ...string[]]).optional().describe("Question category."),
    level: z.enum(["Entry", "Mid", "Senior"]).optional().describe("Target seniority level."),
    company: z.string().optional().describe("Company that asks the question."),
    search: z.string().optional().describe("Free-text search across question and answer."),
    limit: z.number().int().min(1).max(50).default(10).describe("Max questions to return."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ category, level, company, search, limit }) => {
    const needle = search?.toLowerCase();
    const rows = interviewQuestions
      .filter((q) => (category ? q.category === category : true))
      .filter((q) => (level ? q.level === level : true))
      .filter((q) => (company ? q.companies.some((c) => c.toLowerCase().includes(company.toLowerCase())) : true))
      .filter((q) => (needle ? `${q.question} ${q.answer}`.toLowerCase().includes(needle) : true))
      .slice(0, limit ?? 10);

    return {
      content: [{ type: "text", text: JSON.stringify(rows, null, 2) }],
      structuredContent: { questions: rows, count: rows.length },
    };
  },
});
