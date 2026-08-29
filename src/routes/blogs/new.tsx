import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/blogs/new")({
  head: () => ({
    meta: [
      { title: "Write your interview experience — CodeVerse" },
      {
        name: "description",
        content:
          "Publish a round-by-round write-up of your interview: company, role, difficulty, questions asked and the final outcome.",
      },
      { property: "og:title", content: "Write your interview experience — CodeVerse" },
      {
        property: "og:description",
        content: "Share what actually happened in your interview with the CodeVerse community.",
      },
    ],
  }),
  component: NewBlogPage,
});

const outcomes = ["Selected", "Rejected", "Pending"];
const levels = ["Easy", "Medium", "Hard"];

function NewBlogPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    company: "",
    role: "",
    outcome: "Pending",
    difficulty: "Medium",
    rounds: 3,
    tags: "",
    content: "",
  });

  const set = (k: keyof typeof form, v: string | number) => setForm((f) => ({ ...f, [k]: v }));

  const publish = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Sign in first");
      const { data, error } = await supabase
        .from("interview_blogs")
        .insert({
          author_id: user.id,
          title: form.title,
          company: form.company,
          role: form.role,
          outcome: form.outcome,
          difficulty: form.difficulty,
          rounds: Number(form.rounds) || 1,
          tags: form.tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
          content: form.content,
        })
        .select("id")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      toast.success("Experience published");
      void navigate({ to: "/blogs/$id", params: { id: data.id } });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <main className="mx-auto max-w-2xl px-4 py-20 text-center">
          <p className="text-sm text-muted-foreground">
            You need an account to publish an interview experience.
          </p>
          <Button
            variant="hero"
            className="mt-4"
            onClick={() => void navigate({ to: "/auth", search: { next: "/blogs/new" } })}
          >
            Sign in
          </Button>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 py-10">
        <h1 className="text-3xl font-bold tracking-tight">Write your interview experience</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Round-by-round detail helps far more than a summary.
        </p>

        <div className="mt-8 space-y-4 rounded-xl border border-border bg-card p-5">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="Amazon SDE-1 — 4 rounds, on-campus"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="company">Company</Label>
              <Input
                id="company"
                value={form.company}
                onChange={(e) => set("company", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <Input id="role" value={form.role} onChange={(e) => set("role", e.target.value)} />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label>Outcome</Label>
              <div className="flex gap-2">
                {outcomes.map((o) => (
                  <button
                    key={o}
                    onClick={() => set("outcome", o)}
                    className={`rounded-full border px-3 py-1 font-mono text-xs ${
                      form.outcome === o
                        ? "border-primary text-primary"
                        : "border-border text-muted-foreground"
                    }`}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Difficulty</Label>
              <div className="flex gap-2">
                {levels.map((o) => (
                  <button
                    key={o}
                    onClick={() => set("difficulty", o)}
                    className={`rounded-full border px-3 py-1 font-mono text-xs ${
                      form.difficulty === o
                        ? "border-primary text-primary"
                        : "border-border text-muted-foreground"
                    }`}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="rounds">Rounds</Label>
              <Input
                id="rounds"
                type="number"
                min={1}
                value={form.rounds}
                onChange={(e) => set("rounds", Number(e.target.value))}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="tags">Tags (comma separated)</Label>
            <Input
              id="tags"
              value={form.tags}
              onChange={(e) => set("tags", e.target.value)}
              placeholder="DSA, System Design, HR"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="content">Your experience</Label>
            <Textarea
              id="content"
              className="min-h-[16rem]"
              value={form.content}
              onChange={(e) => set("content", e.target.value)}
              placeholder={"Round 1 (online assessment): ...\nRound 2 (DSA): ...\nRound 3 (system design): ...\nHR round: ...\nWhat I'd do differently: ..."}
            />
          </div>
          <Button
            variant="hero"
            disabled={!form.title.trim() || !form.content.trim() || publish.isPending}
            onClick={() => publish.mutate()}
          >
            Publish experience
          </Button>
        </div>
      </main>
    </div>
  );
}
