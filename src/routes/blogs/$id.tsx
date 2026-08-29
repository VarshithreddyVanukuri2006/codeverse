import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Heart, MessageCircle } from "lucide-react";
import { toast } from "sonner";

import { SiteHeader } from "@/components/SiteHeader";
import { VerseAgent } from "@/components/VerseAgent";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/blogs/$id")({
  head: () => ({
    meta: [
      { title: "Interview experience — CodeVerse" },
      {
        name: "description",
        content:
          "A round-by-round interview write-up shared by a CodeVerse developer, with community comments.",
      },
      { property: "og:title", content: "Interview experience — CodeVerse" },
      {
        property: "og:description",
        content: "Read how this candidate's interview actually went, round by round.",
      },
    ],
  }),
  component: BlogPage,
});

type Blog = {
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
  author_id: string;
  profiles: { username: string; display_name: string } | null;
};

type Comment = {
  id: string;
  content: string;
  created_at: string;
  profiles: { username: string; display_name: string } | null;
};

function BlogPage() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [draft, setDraft] = useState("");

  const { data: blog } = useQuery({
    queryKey: ["blog", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("interview_blogs")
        .select("*, profiles(username, display_name)")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return data as unknown as Blog | null;
    },
  });

  const { data: comments } = useQuery({
    queryKey: ["blog-comments", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blog_comments")
        .select("id, content, created_at, profiles(username, display_name)")
        .eq("blog_id", id)
        .order("created_at");
      if (error) throw error;
      return (data ?? []) as unknown as Comment[];
    },
  });

  const { data: likes } = useQuery({
    queryKey: ["blog-likes", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("blog_likes").select("user_id").eq("blog_id", id);
      if (error) throw error;
      return (data ?? []) as { user_id: string }[];
    },
  });

  const liked = !!user && !!likes?.some((l) => l.user_id === user.id);

  const toggleLike = async () => {
    if (!user) {
      toast.error("Sign in to like");
      return;
    }
    if (liked) {
      await supabase.from("blog_likes").delete().eq("blog_id", id).eq("user_id", user.id);
    } else {
      await supabase.from("blog_likes").insert({ blog_id: id, user_id: user.id });
    }
    void qc.invalidateQueries({ queryKey: ["blog-likes", id] });
  };

  const comment = async () => {
    if (!user || !draft.trim()) return;
    const { error } = await supabase
      .from("blog_comments")
      .insert({ blog_id: id, user_id: user.id, content: draft.trim() });
    if (error) {
      toast.error(error.message);
      return;
    }
    setDraft("");
    void qc.invalidateQueries({ queryKey: ["blog-comments", id] });
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-10">
        <Link
          to="/blogs"
          className="flex items-center gap-2 font-mono text-xs text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" /> All experiences
        </Link>

        {blog && (
          <>
            <div className="mt-4 flex flex-wrap gap-3 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              <span className="text-primary">{blog.company || "Unknown"}</span>
              <span>{blog.role}</span>
              <span
                className={cn(
                  blog.outcome === "Selected"
                    ? "text-success"
                    : blog.outcome === "Rejected"
                      ? "text-destructive"
                      : "text-accent",
                )}
              >
                {blog.outcome}
              </span>
              <span>{blog.rounds} rounds</span>
              <span>{blog.difficulty}</span>
            </div>
            <h1 className="mt-3 text-3xl font-bold tracking-tight">{blog.title}</h1>
            <p className="mt-2 font-mono text-xs text-muted-foreground">
              by {blog.profiles?.display_name || blog.profiles?.username || "developer"} ·{" "}
              {new Date(blog.created_at).toLocaleDateString()}
            </p>

            {blog.tags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {blog.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-border px-3 py-1 font-mono text-xs text-muted-foreground"
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}

            <article className="mt-6 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
              {blog.content}
            </article>

            <div className="mt-6 flex items-center gap-3">
              <Button variant="outline" onClick={() => void toggleLike()}>
                <Heart className={cn("size-4", liked && "fill-primary text-primary")} />
                {likes?.length ?? 0}
              </Button>
              <span className="flex items-center gap-1 font-mono text-xs text-muted-foreground">
                <MessageCircle className="size-3.5" /> {comments?.length ?? 0} comments
              </span>
            </div>
          </>
        )}

        <section className="mt-10">
          <h2 className="text-lg font-semibold">Comments</h2>
          <div className="mt-4 space-y-4">
            {comments?.map((c) => (
              <div key={c.id} className="rounded-lg border border-border bg-card p-4 text-sm">
                <span className="font-mono text-xs text-primary">
                  {c.profiles?.display_name || c.profiles?.username || "developer"}
                </span>
                <p className="mt-1 whitespace-pre-wrap">{c.content}</p>
              </div>
            ))}
            {comments?.length === 0 && (
              <p className="text-sm text-muted-foreground">No comments yet.</p>
            )}
          </div>

          {user ? (
            <div className="mt-4 space-y-2">
              <Textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Ask a follow-up or add your own experience…"
              />
              <Button variant="hero" onClick={() => void comment()} disabled={!draft.trim()}>
                Post comment
              </Button>
            </div>
          ) : (
            <Button variant="outline" className="mt-4" asChild>
              <Link to="/auth" search={{ next: `/blogs/${id}` }}>
                Sign in to comment
              </Link>
            </Button>
          )}
        </section>
      </main>
      <VerseAgent />
    </div>
  );
}
