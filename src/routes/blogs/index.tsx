import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Building2, PenLine } from "lucide-react";

import { SiteHeader } from "@/components/SiteHeader";
import { VerseAgent } from "@/components/VerseAgent";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/blogs/")({
  head: () => ({
    meta: [
      { title: "Interview Experiences — CodeVerse" },
      {
        name: "description",
        content:
          "Read and publish real interview experiences: rounds, questions asked, outcomes and lessons learned from developers across companies.",
      },
      { property: "og:title", content: "Interview Experiences — CodeVerse" },
      {
        property: "og:description",
        content: "Real interview write-ups from developers, round by round.",
      },
    ],
  }),
  component: BlogsPage,
});

export type BlogRow = {
  id: string;
  title: string;
  company: string;
  role: string;
  outcome: string;
  difficulty: string;
  rounds: number;
  tags: string[];
  content: string;
  created_at: string;
  profiles: { username: string; display_name: string } | null;
};

export const outcomeClass = (o: string) =>
  o === "Selected" ? "text-success" : o === "Rejected" ? "text-destructive" : "text-accent";

function BlogsPage() {
  const { user } = useAuth();
  const [query, setQuery] = useState("");

  const { data: blogs, isLoading } = useQuery({
    queryKey: ["blogs"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("interview_blogs")
        .select(
          "id, title, company, role, outcome, difficulty, rounds, tags, content, created_at, profiles(username, display_name)",
        )
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) throw error;
      return (data ?? []) as unknown as BlogRow[];
    },
  });

  const list = (blogs ?? []).filter((b) =>
    `${b.title} ${b.company} ${b.role} ${b.tags.join(" ")}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Interview experiences</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Interviewed recently? Write up how it went and help the next candidate.
            </p>
          </div>
          <Button variant="accent" asChild>
            <Link to={user ? "/blogs/new" : "/auth"} search={user ? {} : { next: "/blogs/new" }}>
              <PenLine /> Write experience
            </Link>
          </Button>
        </div>

        <Input
          className="mt-6"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by company, role or tag…"
        />

        <div className="mt-6 space-y-4">
          {isLoading && <p className="text-sm text-muted-foreground">Loading experiences…</p>}
          {!isLoading && list.length === 0 && (
            <p className="rounded-xl border border-dashed border-border px-4 py-12 text-center text-sm text-muted-foreground">
              No experiences published yet. Be the first to share yours.
            </p>
          )}
          {list.map((b) => (
            <Link
              key={b.id}
              to="/blogs/$id"
              params={{ id: b.id }}
              className="block rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/60"
            >
              <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                <span className="flex items-center gap-1 text-primary">
                  <Building2 className="size-3.5" /> {b.company || "Unknown"}
                </span>
                <span>{b.role}</span>
                <span className={cn(outcomeClass(b.outcome))}>{b.outcome}</span>
                <span>{b.rounds} rounds</span>
              </div>
              <h2 className="mt-2 text-lg font-semibold">{b.title}</h2>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{b.content}</p>
              <p className="mt-3 font-mono text-xs text-muted-foreground">
                by {b.profiles?.display_name || b.profiles?.username || "developer"} ·{" "}
                {new Date(b.created_at).toLocaleDateString()}
              </p>
            </Link>
          ))}
        </div>
      </main>
      <VerseAgent />
    </div>
  );
}
