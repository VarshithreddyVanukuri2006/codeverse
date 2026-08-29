import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Coins, MessageSquare, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { SiteHeader } from "@/components/SiteHeader";
import { VerseAgent } from "@/components/VerseAgent";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/bounties")({
  head: () => ({
    meta: [
      { title: "Doubt Bounties — CodeVerse" },
      {
        name: "description",
        content:
          "Stuck on a problem? Put your points on the line and let the community unblock you. Answer bounties to earn points and climb the leaderboard.",
      },
      { property: "og:title", content: "Doubt Bounties — CodeVerse" },
      {
        property: "og:description",
        content: "Post a coding roadblock with a point bounty and get unblocked fast.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BountiesPage,
});

type Bounty = {
  id: string;
  author_id: string;
  title: string;
  details: string;
  topic: string;
  points: number;
  status: string;
  created_at: string;
};

type Answer = {
  id: string;
  bounty_id: string;
  author_id: string;
  body: string;
  accepted: boolean;
  created_at: string;
};

function BountiesPage() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [openForm, setOpenForm] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [form, setForm] = useState({ title: "", details: "", topic: "arrays", points: 25 });
  const [reply, setReply] = useState("");

  const { data } = useQuery({
    queryKey: ["bounties"],
    queryFn: async () => {
      const [{ data: bounties, error }, { data: answers }] = await Promise.all([
        supabase
          .from("bounties")
          .select("id, author_id, title, details, topic, points, status, created_at")
          .order("status", { ascending: true })
          .order("created_at", { ascending: false })
          .limit(100),
        supabase
          .from("bounty_answers")
          .select("id, bounty_id, author_id, body, accepted, created_at")
          .order("created_at", { ascending: true }),
      ]);
      if (error) throw error;
      const ids = [
        ...new Set([
          ...(bounties ?? []).map((b) => b.author_id),
          ...(answers ?? []).map((a) => a.author_id),
        ]),
      ];
      const { data: profiles } = ids.length
        ? await supabase.from("profiles").select("id, username, display_name").in("id", ids)
        : { data: [] };
      const names = new Map(
        (profiles ?? []).map((p) => [p.id, p.display_name || p.username || "member"]),
      );
      return {
        bounties: (bounties ?? []) as Bounty[],
        answers: (answers ?? []) as Answer[],
        names,
      };
    },
  });

  const create = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Sign in first");
      const { error } = await supabase.from("bounties").insert({
        author_id: user.id,
        title: form.title.trim(),
        details: form.details.trim(),
        topic: form.topic.trim() || "general",
        points: Number(form.points) || 25,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Bounty posted");
      setForm({ title: "", details: "", topic: "arrays", points: 25 });
      setOpenForm(false);
      void qc.invalidateQueries({ queryKey: ["bounties"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const answer = useMutation({
    mutationFn: async (bountyId: string) => {
      if (!user) throw new Error("Sign in first");
      const { error } = await supabase
        .from("bounty_answers")
        .insert({ bounty_id: bountyId, author_id: user.id, body: reply.trim() });
      if (error) throw error;
    },
    onSuccess: () => {
      setReply("");
      void qc.invalidateQueries({ queryKey: ["bounties"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const accept = useMutation({
    mutationFn: async (a: Answer) => {
      const { error } = await supabase
        .from("bounty_answers")
        .update({ accepted: true })
        .eq("id", a.id);
      if (error) throw error;
      const { error: e2 } = await supabase
        .from("bounties")
        .update({ status: "solved", accepted_answer_id: a.id })
        .eq("id", a.bounty_id);
      if (e2) throw e2;
    },
    onSuccess: () => {
      toast.success("Answer accepted — points awarded");
      void qc.invalidateQueries({ queryKey: ["bounties"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("bounties").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Bounty removed");
      void qc.invalidateQueries({ queryKey: ["bounties"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Doubt bounties</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Stuck at 2am? Put points on your question — whoever unblocks you earns them.
            </p>
          </div>
          <Button
            variant="hero"
            onClick={() =>
              user ? setOpenForm((v) => !v) : void navigate({ to: "/auth", search: { next: "/bounties" } })
            }
          >
            <Plus className="size-4" /> Post a bounty
          </Button>
        </div>

        {openForm && (
          <div className="mt-6 space-y-3 rounded-xl border border-border bg-card p-4">
            <Input
              placeholder="What are you stuck on?"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <Textarea
              rows={5}
              placeholder="Paste your approach, code or error…"
              value={form.details}
              onChange={(e) => setForm({ ...form, details: e.target.value })}
            />
            <div className="flex gap-3">
              <Input
                className="max-w-40"
                placeholder="topic"
                value={form.topic}
                onChange={(e) => setForm({ ...form, topic: e.target.value })}
              />
              <Input
                type="number"
                className="max-w-32"
                value={form.points}
                onChange={(e) => setForm({ ...form, points: Number(e.target.value) })}
              />
              <Button
                variant="accent"
                disabled={!form.title.trim() || create.isPending}
                onClick={() => create.mutate()}
              >
                Publish
              </Button>
            </div>
          </div>
        )}

        <div className="mt-8 space-y-3">
          {data?.bounties.map((b) => {
            const answers = data.answers.filter((a) => a.bounty_id === b.id);
            const isOpen = expanded === b.id;
            return (
              <div key={b.id} className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-semibold">{b.title}</h2>
                      <span
                        className={cn(
                          "rounded-full border border-border px-2 py-0.5 font-mono text-[10px] uppercase",
                          b.status === "solved" ? "text-success" : "text-accent",
                        )}
                      >
                        {b.status}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{b.details}</p>
                    <p className="mt-2 font-mono text-xs text-muted-foreground">
                      {data.names.get(b.author_id) ?? "member"} · #{b.topic} ·{" "}
                      {new Date(b.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="flex items-center gap-1 font-mono text-sm text-primary">
                      <Coins className="size-4" />
                      {b.points}
                    </span>
                    {(isAdmin || user?.id === b.author_id) && (
                      <Button variant="ghost" size="icon-sm" onClick={() => remove.mutate(b.id)}>
                        <Trash2 className="size-4" />
                      </Button>
                    )}
                  </div>
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-2"
                  onClick={() => setExpanded(isOpen ? null : b.id)}
                >
                  <MessageSquare className="size-4" /> {answers.length} answers
                </Button>

                {isOpen && (
                  <div className="mt-3 space-y-3 border-t border-border pt-3">
                    {answers.map((a) => (
                      <div key={a.id} className="rounded-lg bg-muted/40 p-3 text-sm">
                        <p className="whitespace-pre-wrap">{a.body}</p>
                        <div className="mt-2 flex items-center justify-between">
                          <span className="font-mono text-xs text-muted-foreground">
                            {data.names.get(a.author_id) ?? "member"}
                          </span>
                          {a.accepted ? (
                            <span className="flex items-center gap-1 font-mono text-xs text-success">
                              <Check className="size-3" /> accepted
                            </span>
                          ) : (
                            user?.id === b.author_id && (
                              <Button variant="ghost" size="sm" onClick={() => accept.mutate(a)}>
                                Accept
                              </Button>
                            )
                          )}
                        </div>
                      </div>
                    ))}
                    {user && (
                      <div className="flex gap-2">
                        <Textarea
                          rows={2}
                          placeholder="Help them out…"
                          value={reply}
                          onChange={(e) => setReply(e.target.value)}
                        />
                        <Button
                          variant="accent"
                          disabled={!reply.trim() || answer.isPending}
                          onClick={() => answer.mutate(b.id)}
                        >
                          Send
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
          {data && data.bounties.length === 0 && (
            <p className="text-sm text-muted-foreground">No bounties yet — be the first to post.</p>
          )}
        </div>
      </main>
      <VerseAgent />
    </div>
  );
}
