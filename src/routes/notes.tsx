import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { NotebookPen, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { SiteHeader } from "@/components/SiteHeader";
import { VerseAgent } from "@/components/VerseAgent";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/notes")({
  head: () => {
    const title = "AI notes library — CodeVerse";
    const description =
      "Your saved AI-written study notes: patterns, key points, common mistakes, code templates and flashcards for every problem you solve.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: NotesPage,
});

type Flashcard = { q: string; a: string };

type NoteRow = {
  id: string;
  problem_slug: string;
  problem_title: string;
  topic: string;
  summary: string;
  key_points: string[];
  pitfalls: string[];
  template: string;
  flashcards: Flashcard[];
  starred: boolean;
  created_at: string;
};

function NotesPage() {
  const { user, loading } = useAuth();
  const [notes, setNotes] = useState<NoteRow[]>([]);
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    void supabase
      .from("notes")
      .select("*")
      .order("starred", { ascending: false })
      .order("created_at", { ascending: false })
      .then(({ data }) => setNotes((data ?? []) as unknown as NoteRow[]));
  }, [user]);

  const toggleStar = async (n: NoteRow) => {
    setNotes((prev) => prev.map((x) => (x.id === n.id ? { ...x, starred: !x.starred } : x)));
    const { error } = await supabase.from("notes").update({ starred: !n.starred }).eq("id", n.id);
    if (error) toast.error(error.message);
  };

  const remove = async (id: string) => {
    setNotes((prev) => prev.filter((x) => x.id !== id));
    const { error } = await supabase.from("notes").delete().eq("id", id);
    if (error) toast.error(error.message);
    else toast.success("Note deleted");
  };

  const term = q.trim().toLowerCase();
  const shown = term
    ? notes.filter((n) =>
        `${n.problem_title} ${n.topic} ${n.summary}`.toLowerCase().includes(term),
      )
    : notes;

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-10">
        <div className="flex items-center gap-2">
          <NotebookPen className="size-5 text-primary" />
          <h1 className="font-mono text-2xl font-bold tracking-tight">AI notes</h1>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Every note the AI wrote for you — patterns, mistakes, templates and flashcards, ready for
          revision the night before an interview.
        </p>

        {!user && !loading && (
          <div className="mt-8 rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
            <p>Sign in to keep a personal notes library.</p>
            <Button variant="hero" size="sm" className="mt-4" asChild>
              <Link to="/auth" search={{ next: "/notes" }}>
                Sign in
              </Link>
            </Button>
          </div>
        )}

        {user && (
          <>
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search notes by problem, topic or content…"
              className="mt-6"
            />

            {shown.length === 0 ? (
              <div className="mt-8 rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
                No notes yet. Open any problem and hit{" "}
                <span className="font-mono text-foreground">Write my notes</span>.
                <Button variant="ghost" size="sm" className="ml-2" asChild>
                  <Link to="/problems">Browse problems</Link>
                </Button>
              </div>
            ) : (
              <ul className="mt-6 space-y-3">
                {shown.map((n) => (
                  <li key={n.id} className="rounded-xl border border-border bg-card">
                    <div className="flex items-start justify-between gap-3 p-4">
                      <button
                        type="button"
                        className="flex-1 text-left"
                        onClick={() => setOpenId(openId === n.id ? null : n.id)}
                      >
                        <p className="font-mono text-sm font-bold">{n.problem_title}</p>
                        <p className="mt-1 text-xs text-primary">{n.topic}</p>
                        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{n.summary}</p>
                      </button>
                      <div className="flex shrink-0 items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label="Star note"
                          onClick={() => void toggleStar(n)}
                        >
                          <Star
                            className={cn("size-4", n.starred && "fill-accent text-accent")}
                          />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label="Delete note"
                          onClick={() => void remove(n.id)}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </div>

                    {openId === n.id && (
                      <div className="space-y-4 border-t border-border p-4 text-sm">
                        {n.key_points?.length > 0 && (
                          <div>
                            <h2 className="mb-1 font-mono text-xs uppercase tracking-wider text-muted-foreground">
                              Key points
                            </h2>
                            <ul className="space-y-1">
                              {n.key_points.map((k, i) => (
                                <li key={i} className="flex gap-2">
                                  <span className="text-primary">▸</span>
                                  <span>{k}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {n.pitfalls?.length > 0 && (
                          <div>
                            <h2 className="mb-1 font-mono text-xs uppercase tracking-wider text-muted-foreground">
                              Common mistakes
                            </h2>
                            <ul className="space-y-1">
                              {n.pitfalls.map((p, i) => (
                                <li key={i} className="flex gap-2">
                                  <span className="text-destructive">✕</span>
                                  <span>{p}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {n.template && (
                          <pre className="code overflow-x-auto rounded-lg border border-border bg-background p-3 text-xs">
                            {n.template}
                          </pre>
                        )}
                        {n.flashcards?.length > 0 && (
                          <div className="grid gap-2 sm:grid-cols-2">
                            {n.flashcards.map((f, i) => (
                              <div key={i} className="rounded-lg border border-border bg-background p-3">
                                <p className="font-medium">{f.q}</p>
                                <p className="mt-1 text-muted-foreground">{f.a}</p>
                              </div>
                            ))}
                          </div>
                        )}
                        <Button variant="ghost" size="sm" asChild>
                          <Link to="/problems/$slug" params={{ slug: n.problem_slug }}>
                            Open problem
                          </Link>
                        </Button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </main>
      <VerseAgent context="Notes library" />
    </div>
  );
}
