import { z } from "zod";

import { getProblem } from "./problems";
import { runJudge, type JudgeReport } from "./ai.server";

export const submitInput = z.object({
  slug: z.string().min(1).max(120),
  language: z.string().min(1).max(40),
  code: z.string().min(1).max(20000),
});

const POINTS: Record<string, number> = { Easy: 10, Medium: 25, Hard: 50 };

/**
 * Trusted submission path: the problem statement, tests, difficulty, verdict,
 * score and points are all derived server-side. Clients only send the code, so
 * a fabricated "Accepted" result can never reach the submissions table.
 */
export async function judgeAndRecord(
  userId: string,
  data: z.infer<typeof submitInput>,
): Promise<JudgeReport> {
  const problem = getProblem(data.slug);
  if (!problem) throw new Error("Unknown problem");

  const report = await runJudge({
    title: problem.title,
    statement: problem.statement,
    language: data.language,
    code: data.code,
    tests: problem.tests.map(({ input, output }) => ({ input, output })),
  });

  const score = Math.max(0, Math.min(100, Math.round(report.scores?.overall ?? 0)));
  const accepted = report.verdict === "Accepted";

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.from("submissions").insert({
    user_id: userId,
    problem_slug: problem.slug,
    problem_title: problem.title,
    difficulty: problem.difficulty,
    language: data.language,
    code: data.code,
    verdict: report.verdict,
    score,
    points: accepted ? (POINTS[problem.difficulty] ?? 0) : 0,
  });
  if (error) throw new Error(error.message);

  return report;
}
