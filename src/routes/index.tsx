import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Bot,
  Boxes,
  Braces,
  Gauge,
  MessagesSquare,
  ShieldCheck,
  Sparkle,
  TerminalSquare,
  Workflow,
} from "lucide-react";

import { SiteHeader } from "@/components/SiteHeader";
import { VerseAgent } from "@/components/VerseAgent";
import { Button } from "@/components/ui/button";
import { problems } from "@/lib/problems";
import logo from "@/assets/codeverse-logo.png";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CodeVerse — AI-Powered Online Judge & Coding Mentor" },
      {
        name: "description",
        content:
          "Solve coding problems, get instant verdicts, AI code reviews, generated edge cases, runtime visualisation and interview practice — all in one platform.",
      },
      { property: "og:title", content: "CodeVerse — AI-Powered Online Judge & Coding Mentor" },
      {
        property: "og:description",
        content: "An online judge that explains why your code failed and how to make it better.",
      },
    ],
  }),
  component: Landing,
});

const aiModules = [
  {
    icon: Bot,
    title: "AI Judge",
    body: "Explains mistakes, pinpoints failing edge cases, estimates time & space complexity and suggests optimisations.",
  },
  {
    icon: Boxes,
    title: "AI Test Case Generator",
    body: "Creates empty inputs, max-constraint stress tests, duplicates and boundary conditions your code will hit.",
  },
  {
    icon: Workflow,
    title: "Runtime Visualizer",
    body: "Walks through arrays, sorting passes, graph traversals, trees and DP tables step by step.",
  },
  {
    icon: MessagesSquare,
    title: "AI Interview Mode",
    body: "Turns a solved problem into a mock interview with follow-up questions on trade-offs and scaling.",
  },
  {
    icon: Gauge,
    title: "AI Performance Score",
    body: "Rates correctness, readability, maintainability, efficiency and structure on every submission.",
  },
  {
    icon: ShieldCheck,
    title: "Sandboxed Judge Engine",
    body: "Compile, execute and compare against hidden tests with CPU, memory and timeout limits.",
  },
];

const workflow = [
  "Select problem",
  "Write code",
  "Submit",
  "Compile & execute",
  "Hidden tests",
  "Verdict",
  "AI report",
  "AI score",
];

function Landing() {
  return (
    <div className="min-h-screen">
      <SiteHeader />

      <main>
        <section className="relative overflow-hidden bg-hero-glow">
          <div className="absolute inset-0 grid-lines opacity-60" aria-hidden />
          <div className="relative mx-auto max-w-6xl px-4 py-24 text-center">
            <img
              src={logo}
              alt="CodeVerse"
              width={96}
              height={96}
              className="mx-auto mb-6 h-24 w-24"
            />
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 font-mono text-xs text-primary">
              <Sparkle className="h-3.5 w-3.5" /> AI-powered online judge
            </span>
            <h1 className="mx-auto mt-6 max-w-3xl text-balance text-5xl font-bold leading-tight sm:text-6xl">
              Don't just get a verdict.
              <br />
              <span className="text-gradient-brand">Understand it.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
              CodeVerse evaluates your submission, then acts as a mentor — reviewing your code,
              generating edge cases, scoring quality and drilling you with interview questions.
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <Button asChild variant="hero" size="lg">
                <Link to="/problems">Start solving</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <a href="#ai-modules">Explore AI modules</a>
              </Button>
            </div>

            <div className="mx-auto mt-16 max-w-3xl rounded-xl border border-border bg-card/80 p-5 text-left shadow-panel backdrop-blur">
              <div className="mb-3 flex items-center gap-2 font-mono text-xs text-muted-foreground">
                <TerminalSquare className="h-4 w-4" /> codeverse/judge — submission #10428
              </div>
              <pre className="overflow-x-auto font-mono text-sm leading-relaxed text-muted-foreground">
                <code>{`> compiling  ..... ok
> running hidden tests ..... 12/12 passed
> verdict   : `}<span className="text-success">Accepted</span>{`
> complexity: O(n) time / O(n) space
> ai review : hash map avoids the O(n^2) scan — extract the
              index lookup into a helper for readability
> ai score  : `}<span className="text-accent">92 / 100</span></code>
              </pre>
            </div>
          </div>
        </section>

        <section id="ai-modules" className="mx-auto max-w-6xl px-4 py-20">
          <h2 className="text-3xl font-bold">The AI intelligence layer</h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            A traditional judge stops at Accepted or Wrong Answer. CodeVerse adds five AI modules on
            top of the execution engine.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {aiModules.map((m) => (
              <article
                key={m.title}
                className="group rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/50"
              >
                <m.icon className="h-6 w-6 text-primary" />
                <h3 className="mt-4 font-semibold">{m.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{m.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y border-border/60 bg-surface/40">
          <div className="mx-auto max-w-6xl px-4 py-16">
            <h2 className="text-3xl font-bold">Submission workflow</h2>
            <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {workflow.map((step, i) => (
                <li
                  key={step}
                  className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-3"
                >
                  <span className="font-mono text-sm text-primary">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-sm">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold">Featured problems</h2>
              <p className="mt-2 text-muted-foreground">Pick one and let the AI Judge review it.</p>
            </div>
            <Button asChild variant="outline">
              <Link to="/problems">All problems</Link>
            </Button>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {problems.slice(0, 3).map((p) => (
              <Link
                key={p.slug}
                to="/problems/$slug"
                params={{ slug: p.slug }}
                className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50"
              >
                <div className="flex items-center justify-between">
                  <Braces className="h-5 w-5 text-accent" />
                  <span className="font-mono text-xs text-muted-foreground">{p.difficulty}</span>
                </div>
                <h3 className="mt-4 font-semibold">{p.title}</h3>
                <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{p.statement}</p>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-border/60 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-4 text-center text-sm text-muted-foreground">
          <p className="font-mono">codeVerse — an intelligent online judge & learning platform</p>
          <p>Built with React, TanStack Start and an AI mentor that never sleeps.</p>
        </div>
      </footer>

      <VerseAgent context="User is on the CodeVerse landing page." />
    </div>
  );
}
