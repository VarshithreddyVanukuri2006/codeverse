import { z } from "zod";

const GATEWAY = "https://ai.gateway.lovable.dev/v1/chat/completions";
const MODEL = "google/gemini-2.5-flash";

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export const AGENT_SYSTEM = `You are Verse, the built-in AI mentor of CodeVerse — an AI-powered online judge and learning platform.
You help users with anything on the platform: explaining problems and hints (never dump a full solution unless explicitly asked),
debugging code, complexity analysis, data structures & algorithms concepts, interview preparation, choosing a learning path,
and how to use CodeVerse itself (problems, submissions, verdicts, AI Judge, AI test generator, runtime visualizer, AI score).
You also coach members through the CodeVerse tier ladder, which is earned purely from difficulty-weighted points awarded by the AI Judge:
Bronze Coder (0+), Silver Solver (250+), Gold Architect (750+), Platinum Engineer (1750+), Diamond Strategist (3500+), Legend of the Verse (6000+).
Higher tiers unlock perks such as AI notes, the runtime visualizer, mock-interview follow-ups, referral-board priority, group creation and Legend flair.
When someone asks how to level up, give a concrete week-by-week climb plan: topics, difficulty mix, problems per week, expected points, and the habits to fix.
Be concise and practical. Use markdown, short sections and fenced code blocks with the right language.`;


export const chatInput = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(8000) }))
    .min(1)
    .max(40),
  context: z.string().max(4000).optional(),
});

export const judgeInput = z.object({
  title: z.string(),
  statement: z.string(),
  language: z.string(),
  code: z.string().min(1).max(20000),
  tests: z.array(z.object({ input: z.string(), output: z.string() })),
});

export const testGenInput = z.object({
  title: z.string(),
  statement: z.string(),
  constraints: z.array(z.string()),
});

export const interviewInput = z.object({
  title: z.string(),
  statement: z.string(),
  code: z.string().max(20000).optional(),
});

export type JudgeReport = {
  verdict:
    | "Accepted"
    | "Wrong Answer"
    | "Runtime Error"
    | "Compilation Error"
    | "Time Limit Exceeded";
  summary: string;
  results: { input: string; expected: string; received: string; passed: boolean }[];
  timeComplexity: string;
  spaceComplexity: string;
  mistakes: string[];
  optimizations: string[];
  scores: {
    correctness: number;
    readability: number;
    efficiency: number;
    maintainability: number;
    overall: number;
  };
};

export const EMPTY_REPORT: JudgeReport = {
  verdict: "Runtime Error",
  summary: "The AI Judge could not analyse this submission. Please try again.",
  results: [],
  timeComplexity: "n/a",
  spaceComplexity: "n/a",
  mistakes: [],
  optimizations: [],
  scores: { correctness: 0, readability: 0, efficiency: 0, maintainability: 0, overall: 0 },
};

export async function callAI(messages: ChatMessage[], opts?: { json?: boolean }) {
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) throw new Error("AI is not configured");

  const res = await fetch(GATEWAY, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      messages,
      ...(opts?.json ? { response_format: { type: "json_object" } } : {}),
    }),
  });

  if (res.status === 429) throw new Error("Rate limit reached. Please try again in a moment.");
  if (res.status === 402) throw new Error("AI credits exhausted. Add credits to continue.");
  if (!res.ok) throw new Error(`AI request failed (${res.status})`);

  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return data.choices?.[0]?.message?.content ?? "";
}

export function parseJson<T>(raw: string, fallback: T): T {
  try {
    const cleaned = raw
      .trim()
      .replace(/^```(?:json)?/i, "")
      .replace(/```$/, "");
    return JSON.parse(cleaned) as T;
  } catch {
    return fallback;
  }
}

export async function runJudge(data: z.infer<typeof judgeInput>): Promise<JudgeReport> {
  const raw = await callAI(
    [
      {
        role: "system",
        content: `You are the CodeVerse AI Judge. Statically evaluate a submission against test cases and act as an expert reviewer.
Return ONLY JSON matching this shape:
{"verdict":"Accepted|Wrong Answer|Runtime Error|Compilation Error|Time Limit Exceeded","summary":"1-2 sentences",
"results":[{"input":"","expected":"","received":"","passed":true}],
"timeComplexity":"O(n)","spaceComplexity":"O(1)","mistakes":["..."],"optimizations":["..."],
"scores":{"correctness":0-100,"readability":0-100,"efficiency":0-100,"maintainability":0-100,"overall":0-100}}`,
      },
      {
        role: "user",
        content: `Problem: ${data.title}\n${data.statement}\n\nLanguage: ${data.language}\nCode:\n\`\`\`\n${data.code}\n\`\`\`\n\nTest cases:\n${JSON.stringify(data.tests)}`,
      },
    ],
    { json: true },
  );
  return parseJson<JudgeReport>(raw, EMPTY_REPORT);
}

export async function runTestGen(data: z.infer<typeof testGenInput>) {
  const raw = await callAI(
    [
      {
        role: "system",
        content:
          'Generate tricky hidden test cases (empty input, max constraints, duplicates, boundaries, stress). Return ONLY JSON: {"cases":[{"label":"","input":"","expected":"","why":""}]} with 5-7 cases.',
      },
      {
        role: "user",
        content: `Problem: ${data.title}\n${data.statement}\nConstraints: ${data.constraints.join("; ")}`,
      },
    ],
    { json: true },
  );
  return parseJson<{ cases: { label: string; input: string; expected: string; why: string }[] }>(
    raw,
    { cases: [] },
  );
}

export async function runInterview(data: z.infer<typeof interviewInput>) {
  const raw = await callAI(
    [
      {
        role: "system",
        content:
          'Act as a FAANG interviewer. Return ONLY JSON: {"questions":[{"question":"","hint":"","idealAnswer":""}]} with 5 follow-up questions about the approach, complexity, trade-offs, scaling and edge cases.',
      },
      {
        role: "user",
        content: `Problem: ${data.title}\n${data.statement}\n\nCandidate solution:\n${data.code ?? "(not submitted)"}`,
      },
    ],
    { json: true },
  );
  return parseJson<{ questions: { question: string; hint: string; idealAnswer: string }[] }>(raw, {
    questions: [],
  });
}

export async function runChat(data: z.infer<typeof chatInput>) {
  const messages: ChatMessage[] = [
    {
      role: "system",
      content: data.context
        ? `${AGENT_SYSTEM}\n\nCurrent page context:\n${data.context}`
        : AGENT_SYSTEM,
    },
    ...data.messages,
  ];
  return { reply: await callAI(messages) };
}

export const roadmapInput = z.object({
  headline: z.string().max(300).optional(),
  linkedinUrl: z.string().max(300).optional(),
  skills: z.array(z.string().max(60)).max(30),
  experienceLevel: z.string().max(60),
  targetCompanies: z.string().max(300).optional(),
  solved: z.array(z.object({ title: z.string(), difficulty: z.string() })).max(100),
});

export type Roadmap = {
  summary: string;
  strengths: string[];
  gaps: string[];
  focusTopics: string[];
  recommendedProblems: { title: string; difficulty: string; why: string }[];
  weeklyPlan: { day: string; task: string }[];
};

export const EMPTY_ROADMAP: Roadmap = {
  summary: "Could not build a plan right now. Please try again.",
  strengths: [],
  gaps: [],
  focusTopics: [],
  recommendedProblems: [],
  weeklyPlan: [],
};

export async function runRoadmap(input: z.infer<typeof roadmapInput>): Promise<Roadmap> {
  const raw = await callAI(
    [
      {
        role: "system",
        content: `You are CodeVerse's career coach. Using a developer's LinkedIn-style profile and their solved-problem history,
build a personalised coding preparation plan. Be specific and realistic. Reply with JSON only:
{"summary":"2-3 sentences","strengths":["..."],"gaps":["..."],"focusTopics":["..."],
"recommendedProblems":[{"title":"...","difficulty":"Easy|Medium|Hard","why":"..."}],
"weeklyPlan":[{"day":"Monday","task":"..."}]}`,
      },
      {
        role: "user",
        content: JSON.stringify(input),
      },
    ],
    { json: true },
  );
  return parseJson<Roadmap>(raw, EMPTY_ROADMAP);
}

export const simulateInput = z.object({
  title: z.string().max(200),
  statement: z.string().max(4000),
  language: z.string().max(40),
  code: z.string().min(1).max(20000),
  input: z.string().max(2000),
});

export type SimStep = {
  step: number;
  line: number;
  lineCode: string;
  action: string;
  variables: { name: string; value: string }[];
  callStack: string[];
  output: string;
};

export type Simulation = {
  input: string;
  finalOutput: string;
  steps: SimStep[];
  complexity: string;
  notes: string[];
};

export const EMPTY_SIMULATION: Simulation = {
  input: "",
  finalOutput: "",
  steps: [],
  complexity: "n/a",
  notes: ["The simulator could not trace this program. Please try again."],
};

export async function runSimulate(data: z.infer<typeof simulateInput>): Promise<Simulation> {
  const raw = await callAI(
    [
      {
        role: "system",
        content: `You are the CodeVerse Runtime Visualizer. Dry-run the given program line by line on the given input,
exactly as a debugger would, and report every meaningful state change (assignments, loop iterations, branches, calls, returns, prints).
Merge trivial repetitions but keep at least the first two and last iteration of each loop. Maximum 40 steps.
Return ONLY JSON:
{"input":"...","finalOutput":"...","complexity":"O(n)","notes":["..."],
"steps":[{"step":1,"line":3,"lineCode":"for i in range(n):","action":"what happens in plain English",
"variables":[{"name":"i","value":"0"}],"callStack":["main"],"output":""}]}
"output" is anything printed at that step (empty string if nothing). "variables" is the full visible state after the step.`,
      },
      {
        role: "user",
        content: `Problem: ${data.title}\n${data.statement}\n\nLanguage: ${data.language}\nInput: ${data.input || "(use the first sample input)"}\n\nCode:\n\`\`\`\n${data.code}\n\`\`\``,
      },
    ],
    { json: true },
  );
  return parseJson<Simulation>(raw, EMPTY_SIMULATION);
}

export const notesInput = z.object({
  title: z.string().max(200),
  statement: z.string().max(4000),
  language: z.string().max(40),
  code: z.string().max(20000).optional(),
});

export type Flashcard = { q: string; a: string };

export type Notes = {
  topic: string;
  summary: string;
  keyPoints: string[];
  pitfalls: string[];
  template: string;
  flashcards: Flashcard[];
};

export const EMPTY_NOTES: Notes = {
  topic: "general",
  summary: "Notes could not be generated. Please try again.",
  keyPoints: [],
  pitfalls: [],
  template: "",
  flashcards: [],
};

export async function runNotes(data: z.infer<typeof notesInput>): Promise<Notes> {
  const raw = await callAI(
    [
      {
        role: "system",
        content: `You are CodeVerse's note-taker. Write crisp, revision-ready study notes for a coding problem:
the core pattern, how to recognise it, the approach, complexity, mistakes people make, a reusable code template
in the requested language, and spaced-repetition flashcards. Be concrete, no filler.
Return ONLY JSON:
{"topic":"Hash Map","summary":"3-4 sentences covering the pattern and approach with complexity",
"keyPoints":["..."],"pitfalls":["..."],"template":"code only, no markdown fences",
"flashcards":[{"q":"...","a":"..."}]}
Give 4-7 keyPoints, 3-5 pitfalls and 3-5 flashcards.`,
      },
      {
        role: "user",
        content: `Problem: ${data.title}\n${data.statement}\n\nLanguage: ${data.language}${
          data.code ? `\n\nThe learner's current code:\n\`\`\`\n${data.code}\n\`\`\`` : ""
        }`,
      },
    ],
    { json: true },
  );
  return parseJson<Notes>(raw, EMPTY_NOTES);
}
