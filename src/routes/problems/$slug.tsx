import { useState } from "react";
import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";

import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Boxes, Loader2, MessagesSquare, Play, Sparkle } from "lucide-react";
import { toast } from "sonner";

import { AiNotes } from "@/components/AiNotes";
import { RunSimulator } from "@/components/RunSimulator";
import { SiteHeader } from "@/components/SiteHeader";
import { VerseAgent } from "@/components/VerseAgent";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  generateInterview,
  generateTestCases,
  judgeSubmission,
  type JudgeReport,
} from "@/lib/ai.functions";
import { getProblem, LANGUAGES, type Language, type Problem } from "@/lib/problems";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/problems/$slug")({
  loader: ({ params }) => {
    const problem = getProblem(params.slug);
    if (!problem) throw notFound();
    return { problem };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.problem.title} — CodeVerse` : "Problem — CodeVerse";
    const description = loaderData
      ? `${loaderData.problem.difficulty} problem: ${loaderData.problem.statement.slice(0, 130)}`
      : "Solve coding problems with an AI judge on CodeVerse.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
      ],
    };
  },
  component: ProblemPage,
});

const verdictClass = (v: JudgeReport["verdict"]) =>
  v === "Accepted" ? "text-success" : "text-destructive";

function ProblemPage() {
  const { problem } = Route.useLoaderData() as { problem: Problem };
  const [language, setLanguage] = useState<Language>("python");
  const [code, setCode] = useState(problem.starter.python);
  const [report, setReport] = useState<JudgeReport | null>(null);
  const { user } = useAuth();

  const judge = useServerFn(judgeSubmission);
  const testGen = useServerFn(generateTestCases);
  const interview = useServerFn(generateInterview);

  const submit = useMutation({
    mutationFn: () => judge({ data: { slug: problem.slug, language, code } }),
    onSuccess: (r) => {
      setReport(r);
      toast[r.verdict === "Accepted" ? "success" : "error"](r.verdict);
    },

    onError: (e: Error) => toast.error(e.message || "Judge failed"),
  });

  const cases = useMutation({
    mutationFn: () =>
      testGen({
        data: {
          title: problem.title,
          statement: problem.statement,
          constraints: problem.constraints,
        },
      }),
    onError: (e: Error) => toast.error(e.message),
  });

  const questions = useMutation({
    mutationFn: () =>
      interview({ data: { title: problem.title, statement: problem.statement, code } }),
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-8 lg:grid-cols-2">
        {/* Statement */}
        <section className="space-y-6">
          <Link
            to="/problems"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Problem set
          </Link>
          <div>
            <h1 className="text-3xl font-bold">{problem.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-xs">
              <span
                className={cn(
                  "rounded-full border px-2 py-0.5",
                  problem.difficulty === "Easy"
                    ? "border-success/40 text-success"
                    : problem.difficulty === "Medium"
                      ? "border-accent/40 text-accent"
                      : "border-destructive/40 text-destructive",
                )}
              >
                {problem.difficulty}
              </span>
              {problem.tags.map((t) => (
                <span key={t} className="rounded-full border border-border px-2 py-0.5 text-muted-foreground">
                  {t}
                </span>
              ))}
            </div>
          </div>

          <p className="leading-relaxed text-muted-foreground">{problem.statement}</p>

          <div>
            <h2 className="font-semibold">Constraints</h2>
            <ul className="mt-2 space-y-1 font-mono text-sm text-muted-foreground">
              {problem.constraints.map((c) => (
                <li key={c}>• {c}</li>
              ))}
            </ul>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="font-mono text-xs uppercase text-muted-foreground">Sample input</p>
              <pre className="mt-2 whitespace-pre-wrap font-mono text-sm">{problem.sampleInput}</pre>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="font-mono text-xs uppercase text-muted-foreground">Sample output</p>
              <pre className="mt-2 whitespace-pre-wrap font-mono text-sm">{problem.sampleOutput}</pre>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => cases.mutate()} disabled={cases.isPending}>
              {cases.isPending ? <Loader2 className="animate-spin" /> : <Boxes />} Generate edge cases
            </Button>
            <Button
              variant="outline"
              onClick={() => questions.mutate()}
              disabled={questions.isPending}
            >
              {questions.isPending ? <Loader2 className="animate-spin" /> : <MessagesSquare />}{" "}
              Interview mode
            </Button>
          </div>

          {cases.data && cases.data.cases.length > 0 && (
            <div className="space-y-2">
              <h2 className="font-semibold">AI-generated test cases</h2>
              {cases.data.cases.map((c, i) => (
                <div key={i} className="rounded-lg border border-border bg-card p-4 text-sm">
                  <p className="font-medium text-accent">{c.label}</p>
                  <pre className="mt-2 overflow-x-auto whitespace-pre-wrap font-mono text-xs text-muted-foreground">
                    in: {c.input}
                    {"\n"}out: {c.expected}
                  </pre>
                  <p className="mt-2 text-xs text-muted-foreground">{c.why}</p>
                </div>
              ))}
            </div>
          )}

          {questions.data && questions.data.questions.length > 0 && (
            <div className="space-y-2">
              <h2 className="font-semibold">Interview follow-ups</h2>
              {questions.data.questions.map((q, i) => (
                <details key={i} className="rounded-lg border border-border bg-card p-4 text-sm">
                  <summary className="cursor-pointer font-medium">{q.question}</summary>
                  <p className="mt-2 text-muted-foreground">
                    <span className="text-accent">Hint:</span> {q.hint}
                  </p>
                  <p className="mt-2 text-muted-foreground">{q.idealAnswer}</p>
                </details>
              ))}
            </div>
          )}
        </section>

        {/* Editor + report */}
        <section className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-panel">
            <div className="flex items-center justify-between gap-2 border-b border-border/60 px-3 py-2">
              <div className="flex min-w-0 items-center gap-2">
                <select
                  value={language}
                  onChange={(e) => {
                    const next = e.target.value as Language;
                    setLanguage(next);
                    setCode(problem.starter[next]);
                  }}
                  className="max-w-[12rem] rounded-md border border-border bg-secondary px-2 py-1 font-mono text-xs text-foreground outline-none"
                  aria-label="Programming language"
                >
                  {[...new Set(LANGUAGES.map((l) => l.group))].map((group) => (
                    <optgroup key={group} label={group}>
                      {LANGUAGES.filter((l) => l.group === group).map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.label}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <span className="hidden font-mono text-[11px] text-muted-foreground sm:inline">
                  {LANGUAGES.length} languages
                </span>
              </div>

              <Button
                variant="hero"
                size="sm"
                onClick={() => submit.mutate()}
                disabled={submit.isPending || !user}
                title={user ? undefined : "Sign in to submit"}
              >
                {submit.isPending ? <Loader2 className="animate-spin" /> : <Play />}{" "}
                {user ? "Submit" : "Sign in to submit"}
              </Button>

            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              className="code h-[420px] w-full resize-none bg-transparent p-4 text-sm leading-relaxed text-foreground outline-none"
            />
          </div>

          <AiNotes
            slug={problem.slug}
            title={problem.title}
            statement={problem.statement}
            language={language}
            code={code}
          />

          <RunSimulator
            title={problem.title}
            statement={problem.statement}
            language={language}
            code={code}
            sampleInput={problem.tests[0]?.input ?? ""}
          />

          {submit.isPending && (
            <div className="rounded-xl border border-border bg-card p-4 font-mono text-sm text-muted-foreground">
              compiling → executing in sandbox → running hidden tests → AI review…
            </div>
          )}

          {report && (
            <Tabs defaultValue="verdict" className="rounded-xl border border-border bg-card p-4">
              <TabsList className="w-full">
                <TabsTrigger value="verdict" className="flex-1">
                  Verdict
                </TabsTrigger>
                <TabsTrigger value="review" className="flex-1">
                  AI review
                </TabsTrigger>
                <TabsTrigger value="score" className="flex-1">
                  AI score
                </TabsTrigger>
              </TabsList>

              <TabsContent value="verdict" className="space-y-3 pt-4">
                <p className={cn("font-mono text-lg font-bold", verdictClass(report.verdict))}>
                  {report.verdict}
                </p>
                <p className="text-sm text-muted-foreground">{report.summary}</p>
                <div className="space-y-2">
                  {report.results.map((r, i) => (
                    <div key={i} className="rounded-lg border border-border p-3 font-mono text-xs">
                      <p className={r.passed ? "text-success" : "text-destructive"}>
                        Test {i + 1}: {r.passed ? "passed" : "failed"}
                      </p>
                      <p className="mt-1 whitespace-pre-wrap text-muted-foreground">
                        in: {r.input}
                        {"\n"}expected: {r.expected}
                        {"\n"}got: {r.received}
                      </p>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="review" className="space-y-4 pt-4 text-sm">
                <p className="font-mono text-xs text-muted-foreground">
                  Time {report.timeComplexity} · Space {report.spaceComplexity}
                </p>
                {report.mistakes.length > 0 && (
                  <div>
                    <h3 className="font-semibold">What went wrong</h3>
                    <ul className="mt-2 space-y-1 text-muted-foreground">
                      {report.mistakes.map((m, i) => (
                        <li key={i}>• {m}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {report.optimizations.length > 0 && (
                  <div>
                    <h3 className="font-semibold">Optimisations</h3>
                    <ul className="mt-2 space-y-1 text-muted-foreground">
                      {report.optimizations.map((m, i) => (
                        <li key={i}>• {m}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="score" className="space-y-4 pt-4">
                <div className="flex items-baseline gap-2">
                  <Sparkle className="h-4 w-4 text-accent" />
                  <span className="font-mono text-3xl font-bold text-accent">
                    {report.scores.overall}
                  </span>
                  <span className="text-sm text-muted-foreground">/ 100 overall</span>
                </div>
                {(
                  [
                    ["Correctness", report.scores.correctness],
                    ["Readability", report.scores.readability],
                    ["Efficiency", report.scores.efficiency],
                    ["Maintainability", report.scores.maintainability],
                  ] as const
                ).map(([label, value]) => (
                  <div key={label} className="space-y-1">
                    <div className="flex justify-between font-mono text-xs text-muted-foreground">
                      <span>{label}</span>
                      <span>{value}</span>
                    </div>
                    <Progress value={value} />
                  </div>
                ))}
              </TabsContent>
            </Tabs>
          )}
        </section>
      </main>

      <VerseAgent
        context={`User is solving "${problem.title}" (${problem.difficulty}). Statement: ${problem.statement}. Their current ${language} code:\n${code.slice(0, 2000)}`}
      />
    </div>
  );
}
