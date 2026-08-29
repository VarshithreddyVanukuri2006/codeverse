import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MessagesSquare, Plus, Users } from "lucide-react";
import { toast } from "sonner";

import { SiteHeader } from "@/components/SiteHeader";
import { VerseAgent } from "@/components/VerseAgent";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/community/")({
  head: () => ({
    meta: [
      { title: "Developer Groups — CodeVerse" },
      {
        name: "description",
        content:
          "Join CodeVerse groups where developers and learners discuss interview experiences, DSA doubts, system design and referrals.",
      },
      { property: "og:title", content: "Developer Groups — CodeVerse" },
      {
        property: "og:description",
        content: "Live discussion groups for interview prep, DSA and system design.",
      },
    ],
  }),
  component: CommunityPage,
});

type Group = {
  id: string;
  slug: string;
  name: string;
  description: string;
  topic: string;
};

function CommunityPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [topic, setTopic] = useState("");
  const [description, setDescription] = useState("");

  const { data: groups } = useQuery({
    queryKey: ["groups"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("groups")
        .select("id, slug, name, description, topic")
        .order("created_at");
      if (error) throw error;
      return (data ?? []) as Group[];
    },
  });

  const create = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Sign in to create a group");
      const slug =
        name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") + `-${Math.random().toString(36).slice(2, 6)}`;
      const { error } = await supabase.from("groups").insert({
        slug,
        name,
        description,
        topic: topic || "General",
        created_by: user.id,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Group created");
      setCreating(false);
      setName("");
      setTopic("");
      setDescription("");
      void qc.invalidateQueries({ queryKey: ["groups"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Developer groups</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Talk to other developers and learners about how their interviews actually went.
            </p>
          </div>
          {user ? (
            <Button variant="accent" onClick={() => setCreating((v) => !v)}>
              <Plus /> New group
            </Button>
          ) : (
            <Button variant="outline" asChild>
              <Link to="/auth" search={{ next: "/community" }}>
                Sign in to post
              </Link>
            </Button>
          )}
        </div>

        {creating && (
          <div className="mt-6 space-y-3 rounded-xl border border-border bg-card p-4">
            <Input placeholder="Group name" value={name} onChange={(e) => setName(e.target.value)} />
            <Input
              placeholder="Topic (e.g. Interviews)"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
            <Textarea
              placeholder="What is this group about?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <Button
              variant="hero"
              disabled={!name.trim() || create.isPending}
              onClick={() => create.mutate()}
            >
              Create group
            </Button>
          </div>
        )}

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {groups?.map((g) => (
            <Link
              key={g.id}
              to="/community/$slug"
              params={{ slug: g.slug }}
              className="group rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/60"
            >
              <span className="font-mono text-[11px] uppercase tracking-widest text-primary">
                {g.topic}
              </span>
              <h2 className="mt-2 text-lg font-semibold group-hover:text-primary">{g.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{g.description}</p>
              <span className="mt-4 flex items-center gap-4 font-mono text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <MessagesSquare className="size-3.5" /> Open chat
                </span>
                <span className="flex items-center gap-1">
                  <Users className="size-3.5" /> Everyone welcome
                </span>
              </span>
            </Link>
          ))}
        </div>
      </main>
      <VerseAgent />
    </div>
  );
}
