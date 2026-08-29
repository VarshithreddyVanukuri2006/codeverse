import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Code2, Compass, Sparkles } from "lucide-react";

import { SiteHeader } from "@/components/SiteHeader";
import { VerseAgent } from "@/components/VerseAgent";
import { Button } from "@/components/ui/button";
import { languagePicker, learningPath, studyRules } from "@/lib/learn";
import { LANGUAGES } from "@/lib/problems";

export const Route = createFileRoute("/learn")({
  head: () => {
    const title = "How to learn coding — a 20-week path | CodeVerse";
    const description =
      "A stage-by-stage roadmap for learning to code: foundations, problem solving, data structures, shipping real projects and interview prep, plus which language to pick.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: LearnPage,
});

function LearnPage() {
  const groups = [...new Set(LANGUAGES.map((l) => l.group))];

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <main className="mx-auto max-w-5xl px-4 py-12">
        <header className="max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">Learn to code</p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight">
            From zero to interview-ready, one honest week at a time
          </h1>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Most people fail at learning to code because they collect tutorials instead of building
            skill. This is the path we recommend on CodeVerse: five stages, each with a clear goal,
            what to actually do, and a test that tells you when you are done. Roughly 90 focused
            minutes a day gets you through it in about five months.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button variant="hero" asChild>
              <Link to="/problems">Start with an Easy problem</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/notes">Keep AI notes as you go</Link>
            </Button>
          </div>
        </header>

        {/* Roadmap */}
        <section className="mt-14">
          <h2 className="flex items-center gap-2 text-2xl font-bold">
            <Compass className="size-5 text-primary" /> The 5-stage path
          </h2>
          <ol className="mt-6 space-y-4">
            {learningPath.map((stage, i) => (
              <li
                key={stage.id}
                className="rounded-xl border border-border bg-card p-6 shadow-panel"
              >
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="font-mono text-sm text-accent">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="text-lg font-semibold">{stage.title}</h3>
                  <span className="font-mono text-xs text-muted-foreground">{stage.weeks}</span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  <span className="text-foreground">Goal:</span> {stage.goal}
                </p>

                <div className="mt-4 grid gap-6 md:grid-cols-2">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-wider text-primary">
                      Do this
                    </p>
                    <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
                      {stage.doThis.map((d) => (
                        <li key={d} className="flex gap-2">
                          <span className="text-primary">›</span>
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="font-mono text-xs uppercase tracking-wider text-primary">
                      Practice load
                    </p>
                    <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
                      {stage.practice.map((p) => (
                        <li key={p} className="flex gap-2">
                          <span className="text-primary">›</span>
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <p className="mt-4 rounded-lg border border-accent/30 bg-accent/5 p-3 text-sm">
                  <span className="font-mono text-xs uppercase tracking-wider text-accent">
                    You are done when
                  </span>
                  <br />
                  {stage.proofOfSkill}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* Study rules */}
        <section className="mt-14">
          <h2 className="flex items-center gap-2 text-2xl font-bold">
            <BookOpen className="size-5 text-primary" /> Six rules that decide whether you make it
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {studyRules.map((r) => (
              <div key={r.title} className="rounded-xl border border-border bg-card p-5">
                <h3 className="font-semibold">{r.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{r.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Languages */}
        <section className="mt-14">
          <h2 className="flex items-center gap-2 text-2xl font-bold">
            <Code2 className="size-5 text-primary" /> Which language should you pick?
          </h2>
          <p className="mt-3 max-w-3xl text-sm text-muted-foreground">
            The honest answer: the first one matters far less than sticking with it. Pick from this
            table, then switch only once you can solve Mediums comfortably.
          </p>
          <div className="mt-5 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
            {languagePicker.map((l) => (
              <div key={l.label} className="grid gap-1 p-4 sm:grid-cols-[10rem_1fr] sm:gap-4">
                <span className="font-mono text-sm text-primary">{l.label}</span>
                <span className="text-sm text-muted-foreground">{l.when}</span>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-border bg-card p-6">
            <h3 className="font-semibold">
              All {LANGUAGES.length} languages supported in the CodeVerse editor
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Every problem ships a starter template in each of these — switch language any time and
              the AI Judge, notes and runtime visualizer follow along.
            </p>
            <div className="mt-4 space-y-4">
              {groups.map((group) => (
                <div key={group}>
                  <p className="font-mono text-xs uppercase tracking-wider text-accent">{group}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {LANGUAGES.filter((l) => l.group === group).map((l) => (
                      <span
                        key={l.id}
                        className="rounded-md border border-border bg-secondary px-2.5 py-1 font-mono text-xs"
                      >
                        {l.label}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Use the platform */}
        <section className="mt-14 rounded-xl border border-primary/30 bg-primary/5 p-6">
          <h2 className="flex items-center gap-2 text-2xl font-bold">
            <Sparkles className="size-5 text-primary" /> How to use CodeVerse while you learn
          </h2>
          <ul className="mt-4 grid gap-3 text-sm text-muted-foreground md:grid-cols-2">
            <li>
              <strong className="text-foreground">Runtime Visualizer</strong> — step through your own
              code line by line and watch the variables change. Use it whenever a solution works but
              you cannot say why.
            </li>
            <li>
              <strong className="text-foreground">AI Judge</strong> — you get a verdict plus a code
              review with correctness, efficiency and readability scores, not just "Wrong Answer".
            </li>
            <li>
              <strong className="text-foreground">AI Notes & flashcards</strong> — turn every solved
              problem into revision material and review it on the 1/7/30-day schedule.
            </li>
            <li>
              <strong className="text-foreground">Doubt Bounties</strong> — stake points when you are
              stuck; whoever unblocks you earns them.
            </li>
            <li>
              <strong className="text-foreground">Interview Mode & experience blogs</strong> —
              rehearse with the AI, then read what real candidates faced at the companies you want.
            </li>
            <li>
              <strong className="text-foreground">LinkedIn roadmap</strong> — connect your profile
              and get a plan built around your actual gaps and target companies.
            </li>
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button variant="hero" asChild>
              <Link to="/problems">Solve today's problem</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/community">Join a study group</Link>
            </Button>
          </div>
        </section>
      </main>

      <VerseAgent context="User is reading the CodeVerse learn-to-code roadmap and wants guidance on how to start or structure their practice." />
    </div>
  );
}
