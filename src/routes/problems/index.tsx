import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Search } from "lucide-react";

import { SiteHeader } from "@/components/SiteHeader";
import { VerseAgent } from "@/components/VerseAgent";
import { Input } from "@/components/ui/input";
import { problems, type Difficulty } from "@/lib/problems";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/problems/")({
  head: () => ({
    meta: [
      { title: "Problem Set — CodeVerse" },
      {
        name: "description",
        content:
          "Browse CodeVerse problems by difficulty and tag, then solve them with AI-assisted review, hints and interview practice.",
      },
      { property: "og:title", content: "Problem Set — CodeVerse" },
      {
        property: "og:description",
        content: "Filter, search and solve coding problems with an AI mentor at your side.",
      },
    ],
  }),
  component: ProblemList,
});

const filters: (Difficulty | "All")[] = ["All", "Easy", "Medium", "Hard"];

const difficultyClass = (d: Difficulty) =>
  d === "Easy" ? "text-success" : d === "Medium" ? "text-accent" : "text-destructive";

function ProblemList() {
  const [query, setQuery] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty | "All">("All");

  const list = useMemo(
    () =>
      problems.filter(
        (p) =>
          (difficulty === "All" || p.difficulty === difficulty) &&
          (p.title.toLowerCase().includes(query.toLowerCase()) ||
            p.tags.some((t) => t.toLowerCase().includes(query.toLowerCase()))),
      ),
    [query, difficulty],
  );

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-12">
        <h1 className="text-4xl font-bold">Problem set</h1>
        <p className="mt-2 text-muted-foreground">
          {problems.length} curated problems. Every submission gets an AI review.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title or tag…"
              className="pl-9"
            />
          </div>
          <div className="flex gap-1 rounded-lg border border-border bg-card p-1">
            {filters.map((f) => (
              <button
                key={f}
                onClick={() => setDifficulty(f)}
                className={cn(
                  "rounded-md px-3 py-1.5 font-mono text-xs transition-colors",
                  difficulty === f
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-xl border border-border">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface/60 font-mono text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="hidden px-4 py-3 sm:table-cell">Tags</th>
                <th className="px-4 py-3">Difficulty</th>
                <th className="hidden px-4 py-3 sm:table-cell">Acceptance</th>
              </tr>
            </thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.slug} className="border-t border-border/60 hover:bg-secondary/40">
                  <td className="px-4 py-3">
                    <Link
                      to="/problems/$slug"
                      params={{ slug: p.slug }}
                      className="font-medium hover:text-primary"
                    >
                      {p.title}
                    </Link>
                  </td>
                  <td className="hidden px-4 py-3 sm:table-cell">
                    <div className="flex flex-wrap gap-1.5">
                      {p.tags.map((t) => (
                        <span
                          key={t}
                          className="rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className={cn("px-4 py-3 font-mono text-xs", difficultyClass(p.difficulty))}>
                    {p.difficulty}
                  </td>
                  <td className="hidden px-4 py-3 font-mono text-xs text-muted-foreground sm:table-cell">
                    {p.acceptance}%
                  </td>
                </tr>
              ))}
              {list.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-muted-foreground">
                    No problems match that search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
      <VerseAgent context="User is browsing the CodeVerse problem set." />
    </div>
  );
}
