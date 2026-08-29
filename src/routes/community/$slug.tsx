import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, SendHorizonal } from "lucide-react";
import { toast } from "sonner";

import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/community/$slug")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.slug.replace(/-/g, " ")} — CodeVerse groups` },
      {
        name: "description",
        content:
          "Chat with developers and learners about interview experiences, problems and preparation strategy.",
      },
      { property: "og:title", content: "CodeVerse group chat" },
      {
        property: "og:description",
        content: "Live group discussion for interview prep and coding help.",
      },
    ],
  }),
  component: GroupPage,
});

type Message = {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  profiles: { username: string; display_name: string } | null;
};

function GroupPage() {
  const { slug } = Route.useParams();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const { data: group } = useQuery({
    queryKey: ["group", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("groups")
        .select("id, name, description, topic")
        .eq("slug", slug)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const groupId = group?.id;

  const { data: isMember } = useQuery({
    queryKey: ["group-member", groupId, user?.id],
    enabled: !!groupId && !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("group_members")
        .select("id")
        .eq("group_id", groupId!)
        .eq("user_id", user!.id)
        .maybeSingle();
      if (error) throw error;
      return !!data;
    },
  });

  const joinGroup = async () => {
    if (!user || !groupId) return;
    const { error } = await supabase
      .from("group_members")
      .insert({ group_id: groupId, user_id: user.id });
    if (error) {
      toast.error(error.message);
      return;
    }
    await qc.invalidateQueries({ queryKey: ["group-member", groupId, user.id] });
    await qc.invalidateQueries({ queryKey: ["group-messages", groupId] });
  };

  const { data: messages } = useQuery({
    queryKey: ["group-messages", groupId],
    enabled: !!groupId && !!isMember,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("group_messages")
        .select("id, content, created_at, user_id, profiles(username, display_name)")
        .eq("group_id", groupId!)
        .order("created_at")
        .limit(200);
      if (error) throw error;
      return (data ?? []) as unknown as Message[];
    },
  });


  useEffect(() => {
    if (!groupId || !isMember) return;
    const channel = supabase
      .channel(`group-${groupId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "group_messages", filter: `group_id=eq.${groupId}` },
        () => void qc.invalidateQueries({ queryKey: ["group-messages", groupId] }),
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [groupId, isMember, qc]);


  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    if (!user || !groupId || !draft.trim()) return;
    setSending(true);
    const { error } = await supabase
      .from("group_messages")
      .insert({ group_id: groupId, user_id: user.id, content: draft.trim() });
    setSending(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setDraft("");
    void qc.invalidateQueries({ queryKey: ["group-messages", groupId] });
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto flex max-w-3xl flex-col px-4 py-8">
        <Link
          to="/community"
          className="flex items-center gap-2 font-mono text-xs text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" /> All groups
        </Link>

        <h1 className="mt-4 text-2xl font-bold tracking-tight">{group?.name ?? "Group"}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{group?.description}</p>

        {user && !isMember ? (
          <div className="mt-6 rounded-xl border border-border bg-card p-10 text-center">
            <p className="text-sm text-muted-foreground">
              This group's conversation is private to its members.
            </p>
            <Button variant="hero" className="mt-4" onClick={() => void joinGroup()}>
              Join group
            </Button>
          </div>
        ) : !user ? (
          <div className="mt-6 rounded-xl border border-border bg-card p-10 text-center">
            <p className="text-sm text-muted-foreground">
              Sign in and join this group to read and post messages.
            </p>
            <Button variant="outline" className="mt-4" asChild>
              <Link to="/auth" search={{ next: `/community/${slug}` }}>
                Sign in to join the conversation
              </Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="mt-6 min-h-[24rem] space-y-4 rounded-xl border border-border bg-card p-4">
              {(messages?.length ?? 0) === 0 && (
                <p className="py-12 text-center text-sm text-muted-foreground">
                  No messages yet — start the conversation.
                </p>
              )}
              {messages?.map((m) => (
                <div key={m.id} className="text-sm">
                  <span className="font-mono text-xs text-primary">
                    {m.profiles?.display_name || m.profiles?.username || "developer"}
                  </span>
                  <span className="ml-2 font-mono text-[11px] text-muted-foreground">
                    {new Date(m.created_at).toLocaleString()}
                  </span>
                  <p className="mt-1 whitespace-pre-wrap leading-relaxed">{m.content}</p>
                </div>
              ))}
              <div ref={endRef} />
            </div>

            <div className="mt-4 flex items-end gap-2">
              <Textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Share your interview experience or ask a question…"
                className="min-h-[3rem]"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void send();
                  }
                }}
              />
              <Button variant="hero" size="icon" disabled={sending} onClick={() => void send()}>
                <SendHorizonal />
              </Button>
            </div>
          </>
        )}

      </main>
    </div>
  );
}
