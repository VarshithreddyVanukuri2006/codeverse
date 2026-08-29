import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Ban, Megaphone, ShieldCheck, ShieldOff, SlidersHorizontal, Trash2, Undo2 } from "lucide-react";
import { toast } from "sonner";

import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin console — CodeVerse" },
      {
        name: "description",
        content:
          "Full control panel for CodeVerse admins: members, roles, suspensions, content moderation, announcements and the audit log.",
      },
      { property: "og:title", content: "Admin console — CodeVerse" },
      {
        property: "og:description",
        content: "Full platform control for CodeVerse administrators.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminPage,
});

type SuspensionRow = { id: string; is_suspended: boolean; suspended_reason: string };

function AdminPage() {

  const { user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [search, setSearch] = useState("");
  const [ann, setAnn] = useState({ title: "", body: "", kind: "info", pinned: false });

  const log = async (action: string, target_type: string, target_id: string, reason = "") => {
    if (!user) return;
    await supabase
      .from("moderation_log")
      .insert({ actor_id: user.id, action, target_type, target_id, reason });
    void qc.invalidateQueries({ queryKey: ["admin-log"] });
  };

  const { data: stats } = useQuery({
    queryKey: ["admin-stats"],
    enabled: isAdmin,
    queryFn: async () => {
      const [members, subs, blogs, groups, bounties, referrals] = await Promise.all([
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase.from("submissions").select("id", { count: "exact", head: true }),
        supabase.from("interview_blogs").select("id", { count: "exact", head: true }),
        supabase.from("groups").select("id", { count: "exact", head: true }),
        supabase.from("bounties").select("id", { count: "exact", head: true }),
        supabase.from("referrals").select("id", { count: "exact", head: true }),
      ]);
      return {
        Members: members.count ?? 0,
        Submissions: subs.count ?? 0,
        Experiences: blogs.count ?? 0,
        Groups: groups.count ?? 0,
        Bounties: bounties.count ?? 0,
        Referrals: referrals.count ?? 0,
      };
    },
  });

  const { data: members } = useQuery({
    queryKey: ["admin-members"],
    enabled: isAdmin,
    queryFn: async () => {
      const [{ data: profiles }, { data: roles }, { data: suspensions }] = await Promise.all([
        supabase
          .from("profiles")
          .select("id, username, display_name, company, created_at")
          .order("created_at", { ascending: false })
          .limit(200),
        supabase.from("user_roles").select("user_id, role"),
        (supabase.rpc as unknown as (fn: string) => Promise<{ data: SuspensionRow[] | null }>)(
          "admin_list_suspensions",
        ),
      ]);
      const adminIds = new Set(
        (roles ?? []).filter((r) => r.role === "admin").map((r) => r.user_id),
      );
      const suspended = new Map((suspensions ?? []).map((s) => [s.id, s.is_suspended]));
      return (profiles ?? []).map((p) => ({
        ...p,
        isAdmin: adminIds.has(p.id),
        is_suspended: suspended.get(p.id) ?? false,
      }));
    },
  });


  const { data: content } = useQuery({
    queryKey: ["admin-content"],
    enabled: isAdmin,
    queryFn: async () => {
      const [blogs, messages] = await Promise.all([
        supabase
          .from("interview_blogs")
          .select("id, title, company, created_at")
          .order("created_at", { ascending: false })
          .limit(50),
        supabase
          .from("group_messages")
          .select("id, content, created_at")
          .order("created_at", { ascending: false })
          .limit(50),
      ]);
      return { blogs: blogs.data ?? [], messages: messages.data ?? [] };
    },
  });

  const { data: announcements } = useQuery({
    queryKey: ["admin-announcements"],
    enabled: isAdmin,
    queryFn: async () => {
      const { data } = await supabase
        .from("announcements")
        .select("id, title, body, kind, pinned, active, created_at")
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const { data: auditLog } = useQuery({
    queryKey: ["admin-log"],
    enabled: isAdmin,
    queryFn: async () => {
      const { data } = await supabase
        .from("moderation_log")
        .select("id, action, target_type, target_id, reason, created_at")
        .order("created_at", { ascending: false })
        .limit(50);
      return data ?? [];
    },
  });

  const toggleSuspend = useMutation({
    mutationFn: async (m: { id: string; is_suspended: boolean }) => {
      const { error } = await (
        supabase.rpc as unknown as (
          fn: string,
          args: Record<string, unknown>,
        ) => Promise<{ error: Error | null }>
      )("admin_set_suspension", {
        _user_id: m.id,
        _suspended: !m.is_suspended,
        _reason: m.is_suspended ? "" : "Admin action",
      });
      if (error) throw error;
      await log(m.is_suspended ? "unsuspend" : "suspend", "profile", m.id);
    },

    onSuccess: () => {
      toast.success("Member updated");
      void qc.invalidateQueries({ queryKey: ["admin-members"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const toggleAdmin = useMutation({
    mutationFn: async (m: { id: string; isAdmin: boolean }) => {
      if (m.isAdmin) {
        const { error } = await supabase
          .from("user_roles")
          .delete()
          .eq("user_id", m.id)
          .eq("role", "admin");
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("user_roles")
          .insert({ user_id: m.id, role: "admin" });
        if (error) throw error;
      }
      await log(m.isAdmin ? "revoke_admin" : "grant_admin", "profile", m.id);
    },
    onSuccess: () => {
      toast.success("Role updated");
      void qc.invalidateQueries({ queryKey: ["admin-members"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const removeContent = useMutation({
    mutationFn: async (t: { table: "interview_blogs" | "group_messages"; id: string }) => {
      const { error } = await supabase.from(t.table).delete().eq("id", t.id);
      if (error) throw error;
      await log("delete", t.table, t.id);
    },
    onSuccess: () => {
      toast.success("Removed");
      void qc.invalidateQueries({ queryKey: ["admin-content"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const saveAnnouncement = useMutation({
    mutationFn: async () => {
      if (!user) return;
      const { error } = await supabase.from("announcements").insert({
        author_id: user.id,
        title: ann.title.trim(),
        body: ann.body.trim(),
        kind: ann.kind,
        pinned: ann.pinned,
      });
      if (error) throw error;
      await log("announce", "announcement", ann.title.trim());
    },
    onSuccess: () => {
      toast.success("Announcement published");
      setAnn({ title: "", body: "", kind: "info", pinned: false });
      void qc.invalidateQueries({ queryKey: ["admin-announcements"] });
      void qc.invalidateQueries({ queryKey: ["announcements-active"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const announcementAction = useMutation({
    mutationFn: async (a: { id: string; active?: boolean; remove?: boolean }) => {
      if (a.remove) {
        const { error } = await supabase.from("announcements").delete().eq("id", a.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("announcements")
          .update({ active: a.active === true })
          .eq("id", a.id);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin-announcements"] });
      void qc.invalidateQueries({ queryKey: ["announcements-active"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (loading) return null;

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <main className="mx-auto max-w-md px-4 py-20 text-center">
          <ShieldCheck className="mx-auto size-8 text-muted-foreground" />
          <h1 className="mt-4 text-xl font-semibold">Admins only</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            This console is restricted to CodeVerse administrators.
          </p>
          {!user && (
            <Button
              variant="hero"
              className="mt-4"
              onClick={() => void navigate({ to: "/auth", search: { next: "/admin" } })}
            >
              Sign in
            </Button>
          )}
        </main>
      </div>
    );
  }

  const filtered = (members ?? []).filter((m) =>
    `${m.display_name} ${m.username} ${m.company}`.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-5xl animate-fade-up px-4 py-10">
        <h1 className="text-3xl font-bold tracking-tight">Admin console</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Full control: members, roles, suspensions, content, announcements and audit trail.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="outline" size="sm" className="press" asChild>
            <Link to="/moderation">
              <ShieldOff className="size-4" /> Open moderation desk
            </Link>
          </Button>
          <Button variant="outline" size="sm" className="press" asChild>
            <Link to="/admin-config">
              <SlidersHorizontal className="size-4" /> Tier &amp; game settings
            </Link>
          </Button>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {Object.entries(stats ?? {}).map(([label, value]) => (
            <div key={label} className="card-interactive rounded-xl border border-border bg-card p-4">

              <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                {label}
              </p>
              <p className="mt-2 text-2xl font-bold text-primary">{value}</p>
            </div>
          ))}
        </div>

        <Tabs defaultValue="members" className="mt-10">
          <TabsList>
            <TabsTrigger value="members">Members</TabsTrigger>
            <TabsTrigger value="content">Content</TabsTrigger>
            <TabsTrigger value="announcements">Announcements</TabsTrigger>
            <TabsTrigger value="audit">Audit log</TabsTrigger>
          </TabsList>

          <TabsContent value="members" className="mt-4 space-y-2">
            <Input
              placeholder="Search members…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-sm"
            />
            {filtered.map((m) => (
              <div
                key={m.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-card px-4 py-3 text-sm"
              >
                <span className={cn(m.is_suspended && "line-through opacity-60")}>
                  {m.display_name || m.username}{" "}
                  <span className="font-mono text-xs text-muted-foreground">@{m.username}</span>
                  {m.isAdmin && (
                    <span className="ml-2 rounded-full border border-primary/50 px-2 py-0.5 font-mono text-[10px] uppercase text-primary">
                      admin
                    </span>
                  )}
                </span>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleAdmin.mutate({ id: m.id, isAdmin: m.isAdmin })}
                  >
                    {m.isAdmin ? <ShieldOff className="size-4" /> : <ShieldCheck className="size-4" />}
                    {m.isAdmin ? "Revoke" : "Make admin"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      toggleSuspend.mutate({ id: m.id, is_suspended: m.is_suspended })
                    }
                  >
                    {m.is_suspended ? <Undo2 className="size-4" /> : <Ban className="size-4" />}
                    {m.is_suspended ? "Restore" : "Suspend"}
                  </Button>
                </div>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="content" className="mt-4 grid gap-6 lg:grid-cols-2">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
                Experiences
              </h2>
              <div className="mt-3 space-y-2">
                {content?.blogs.map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm"
                  >
                    <span className="truncate">
                      {b.title} <span className="text-muted-foreground">· {b.company}</span>
                    </span>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() =>
                        removeContent.mutate({ table: "interview_blogs", id: b.id })
                      }
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
                Group messages
              </h2>
              <div className="mt-3 space-y-2">
                {content?.messages.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm"
                  >
                    <span className="truncate">{m.content}</span>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => removeContent.mutate({ table: "group_messages", id: m.id })}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="announcements" className="mt-4 space-y-4">
            <div className="space-y-3 rounded-xl border border-border bg-card p-4">
              <Input
                placeholder="Announcement title"
                value={ann.title}
                onChange={(e) => setAnn({ ...ann, title: e.target.value })}
              />
              <Textarea
                rows={3}
                placeholder="Details shown to every member"
                value={ann.body}
                onChange={(e) => setAnn({ ...ann, body: e.target.value })}
              />
              <div className="flex flex-wrap items-center gap-2">
                {["info", "success", "warning"].map((k) => (
                  <Button
                    key={k}
                    variant={ann.kind === k ? "accent" : "ghost"}
                    size="sm"
                    onClick={() => setAnn({ ...ann, kind: k })}
                  >
                    {k}
                  </Button>
                ))}
                <Button
                  variant={ann.pinned ? "accent" : "ghost"}
                  size="sm"
                  onClick={() => setAnn({ ...ann, pinned: !ann.pinned })}
                >
                  pinned
                </Button>
                <Button
                  variant="hero"
                  disabled={!ann.title.trim() || saveAnnouncement.isPending}
                  onClick={() => saveAnnouncement.mutate()}
                >
                  <Megaphone className="size-4" /> Publish
                </Button>
              </div>
            </div>

            {announcements?.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-4 py-3 text-sm"
              >
                <span className={cn(!a.active && "opacity-50")}>
                  <span className="font-semibold">{a.title}</span>{" "}
                  <span className="font-mono text-xs text-muted-foreground">{a.kind}</span>
                </span>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => announcementAction.mutate({ id: a.id, active: !a.active })}
                  >
                    {a.active ? "Hide" : "Show"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => announcementAction.mutate({ id: a.id, remove: true })}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="audit" className="mt-4 space-y-2">
            {auditLog?.length ? (
              auditLog.map((l) => (
                <div
                  key={l.id}
                  className="flex items-center justify-between rounded-lg border border-border bg-card px-4 py-2 font-mono text-xs"
                >
                  <span>
                    {l.action} · {l.target_type} · {l.target_id.slice(0, 12)}
                  </span>
                  <span className="text-muted-foreground">
                    {new Date(l.created_at).toLocaleString()}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No admin actions recorded yet.</p>
            )}
          </TabsContent>
        </Tabs>

        <p className="mt-8 text-sm text-muted-foreground">
          Jump to{" "}
          <Link to="/community" className="text-primary hover:underline">
            Groups
          </Link>
          ,{" "}
          <Link to="/bounties" className="text-primary hover:underline">
            Bounties
          </Link>{" "}
          or{" "}
          <Link to="/referrals" className="text-primary hover:underline">
            Referrals
          </Link>
          .
        </p>
      </main>
    </div>
  );
}
