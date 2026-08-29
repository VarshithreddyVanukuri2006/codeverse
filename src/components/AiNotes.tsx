import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { BookOpen, Loader2, NotebookPen, RotateCcw, Save } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { generateNotes, type Notes } from "@/lib/ai.functions";

type Props = {
  slug: string;
  title: string;
  statement: string;
  language: string;
  code: string;
};

export function AiNotes({ slug, title, statement, language, code }: Props) {
  const make = useServerFn(generateNotes);
  const { user } = useAuth();
  const [notes, setNotes] = useState<Notes | null>(null);
  const [flipped, setFlipped] = useState<number | null>(null);
  const [saved, setSaved] = useState(false);

  const build = useMutation({
    mutationFn: () => make({ data: { title, statement, language, code } }),
    onSuccess: (n) => {
      setNotes(n);
      setSaved(false);
      setFlipped(null);
    },
    onError: (e: Error) => toast.error(e.message || "Could not write notes"),
  });

  const save = useMutation({
    mutationFn: async () => {
      if (!notes || !user) return;
      const { error } = await supabase.from("notes").insert({
        user_id: user.id,
        problem_slug: slug,
        problem_title: title,
        topic: notes.topic,
        summary: notes.summary,
        key_points: notes.keyPoints,
        pitfalls: notes.pitfalls,
        template: notes.template,
        flashcards: notes.flashcards,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setSaved(true);
      toast.success("Saved to your notes");
    },
    onError: (e: Error) => toast.error(e.message || "Could not save"),
  });

  return (
    <section className="rounded-xl border border-border bg-card">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4">
        <div className="flex items-center gap-2">
          <NotebookPen className="size-4 text-primary" />
          <h2 className="font-mono text-sm font-bold tracking-tight">AI notes</h2>
          <span className="text-xs text-muted-foreground">revision-ready study notes for this problem</span>
        </div>
        <div className="flex items-center gap-2">
          {notes && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => build.mutate()}
              disabled={build.isPending}
            >
              <RotateCcw className="size-4" /> Regenerate
            </Button>
          )}
          {notes &&
            (user ? (
              <Button
                variant="accent"
                size="sm"
                onClick={() => save.mutate()}
                disabled={save.isPending || saved}
              >
                {save.isPending ? <Loader2 className="animate-spin" /> : <Save />}
                {saved ? "Saved" : "Save"}
              </Button>
            ) : (
              <Button variant="ghost" size="sm" asChild>
                <Link to="/auth" search={{ next: `/problems/${slug}` }}>
                  Sign in to save
                </Link>
              </Button>
            ))}
          {!notes && (
            <Button variant="hero" size="sm" onClick={() => build.mutate()} disabled={build.isPending}>
              {build.isPending ? <Loader2 className="animate-spin" /> : <BookOpen />} Write my notes
            </Button>
          )}
        </div>
      </header>

      {build.isPending && (
        <p className="p-4 font-mono text-sm text-muted-foreground">
          reading the problem → extracting the pattern → drafting notes…
        </p>
      )}

      {notes && !build.isPending && (
        <div className="space-y-5 p-4">
          <div>
            <span className="rounded-full border border-primary/40 bg-primary/10 px-2.5 py-1 font-mono text-xs text-primary">
              {notes.topic}
            </span>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{notes.summary}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h3 className="mb-2 font-mono text-xs uppercase tracking-wider text-muted-foreground">
                Key points
              </h3>
              <ul className="space-y-1.5 text-sm">
                {notes.keyPoints.map((k, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-primary">▸</span>
                    <span>{k}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="mb-2 font-mono text-xs uppercase tracking-wider text-muted-foreground">
                Common mistakes
              </h3>
              <ul className="space-y-1.5 text-sm">
                {notes.pitfalls.map((p, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-destructive">✕</span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {notes.template && (
            <div>
              <h3 className="mb-2 font-mono text-xs uppercase tracking-wider text-muted-foreground">
                Reusable template
              </h3>
              <pre className="code overflow-x-auto rounded-lg border border-border bg-background p-3 text-xs leading-relaxed">
                {notes.template}
              </pre>
            </div>
          )}

          {notes.flashcards.length > 0 && (
            <div>
              <h3 className="mb-2 font-mono text-xs uppercase tracking-wider text-muted-foreground">
                Flashcards — tap to flip
              </h3>
              <div className="grid gap-2 sm:grid-cols-2">
                {notes.flashcards.map((f, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setFlipped(flipped === i ? null : i)}
                    className="rounded-lg border border-border bg-background p-3 text-left text-sm transition-colors hover:border-primary/50"
                  >
                    <p className="font-medium">{f.q}</p>
                    {flipped === i && <p className="mt-2 text-muted-foreground">{f.a}</p>}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
