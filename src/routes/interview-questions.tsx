import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";

import { SiteHeader } from "@/components/SiteHeader";
import { VerseAgent } from "@/components/VerseAgent";
import { Input } from "@/components/ui/input";
import {
  interviewQuestions,
  questionCategories,
  type QuestionCategory,
} from "@/lib/interview-questions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/interview-questions")({
  head: () => ({
    meta: [
      { title: "Interview Questions Bank — CodeVerse" },
      {
        name: "description",
        content:
          "A curated bank of technical interview questions with model answers across data structures, algorithms, system design, databases and behavioral rounds.",
      },
      { property: "og:title", content: "Interview Questions Bank — CodeVerse" },
      {
        property: "og:description",
        content: "Practice real interview questions with concise, senior-level model answers.",
      },
    ],
  }),
  component: QuestionsPage,
});

function QuestionsPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<QuestionCategory | "All">("All");
  const [open, setOpen] = useState<string | null>(null);

  const list = useMemo(
    () =>
      interviewQuestions.filter(
        (q) =>
          (category === "All" || q.category === category) &&
          (q.question.toLowerCase().includes(query.toLowerCase()) ||
            q.companies.join(" ").toLowerCase().includes(query.toLowerCase())),
      ),
    [query, category],
  );

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="text-3xl font-bold tracking-tight">Interview questions</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {interviewQuestions.length} questions with model answers, grouped by round type.
        </p>

        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search questions or companies…"
          className="mt-6"
        />

        <div className="mt-4 flex flex-wrap gap-2">
          {(["All", ...questionCategories] as const).map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={cn(
                "rounded-full border border-border px-3 py-1 font-mono text-xs transition-colors",
                category === c
                  ? "border-primary text-primary"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="mt-6 space-y-2">
          {list.map((q) => (
            <div key={q.id} className="rounded-xl border border-border bg-card">
              <button
                onClick={() => setOpen(open === q.id ? null : q.id)}
                className="flex w-full items-start gap-3 px-4 py-4 text-left"
              >
                <ChevronDown
                  className={cn(
                    "mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform",
                    open === q.id && "rotate-180",
                  )}
                />
                <span className="flex-1">
                  <span className="block text-sm font-medium">{q.question}</span>
                  <span className="mt-1 block font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                    {q.category} · {q.level} · {q.companies.join(", ")}
                  </span>
                </span>
              </button>
              {open === q.id && (
                <p className="border-t border-border/60 px-4 py-4 text-sm leading-relaxed text-muted-foreground">
                  {q.answer}
                </p>
              )}
            </div>
          ))}
          {list.length === 0 && (
            <p className="py-10 text-center text-sm text-muted-foreground">No questions match.</p>
          )}
        </div>
      </main>
      <VerseAgent />
    </div>
  );
}
