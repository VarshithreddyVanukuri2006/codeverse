import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  chatInput,
  interviewInput,
  runChat,
  runInterview,
  notesInput,
  runNotes,
  roadmapInput,
  runRoadmap,
  runSimulate,
  runTestGen,
  simulateInput,
  testGenInput,
} from "./ai.server";
import { judgeAndRecord, submitInput } from "./submissions.server";

export type { Flashcard, JudgeReport, Notes, Roadmap, SimStep, Simulation } from "./ai.server";

export const chatWithAgent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => chatInput.parse(data))
  .handler(async ({ data }) => runChat(data));

export const judgeSubmission = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => submitInput.parse(data))
  .handler(async ({ data, context }) => judgeAndRecord(context.userId, data));

export const generateTestCases = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => testGenInput.parse(data))
  .handler(async ({ data }) => runTestGen(data));

export const generateInterview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => interviewInput.parse(data))
  .handler(async ({ data }) => runInterview(data));

export const buildRoadmap = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => roadmapInput.parse(data))
  .handler(async ({ data }) => runRoadmap(data));

export const simulateRun = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => simulateInput.parse(data))
  .handler(async ({ data }) => runSimulate(data));

export const generateNotes = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => notesInput.parse(data))
  .handler(async ({ data }) => runNotes(data));
