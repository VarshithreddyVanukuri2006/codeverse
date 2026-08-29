import { useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Ban, RefreshCw, Search, ShieldCheck, Undo2 } from "lucide-react";
import { toast } from "sonner";

import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/moderation")({
  head: () => {
    const title = "Moderation — suspension review | CodeVerse";
    const description =
      "Admin-only moderation desk: review suspension status and reasons, suspend or restore members, and read the audit trail.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "robots", content: "noindex" },
      ],
    };
  },
  component: ModerationPage,
});

type SuspensionRow = { id: string; is_suspended: boolean; suspended_reason: string };
type Filter = "all" | "suspended" | "active";

/** Suspension data is readable only through the admin security-definer RPC. */
async function listSuspensions() {
  const { data, error } = await (
    supabase.rpc as unknown as (
      fn: string,
    ) => Promise<{ data: SuspensionRow[] | null; error: Error | null }>
  )("admin_list_suspensions");
  if (error) throw error;
  return data ?? [];
}

function ModerationPage() {
  const { user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("suspended");
  const [openId, setOpenId] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  const membersQuery = useQuery({
    queryKey: ["moderation-members"],
    enabled: isAdmin,
    queryFn: async () => {
      const [{ data: profiles, error }, suspensions] = await Promise.all([
        supabase
          .from("profiles")
          .select("id, username, display_name, company, created_at")
          .order("created_at", { ascending: false })
          .limit(500),
        listSuspensions(),
      ]);
      if (error) throw error;
      const byId = new Map(suspensions.map((s) => [s.id, s]));
      return (profiles ?? []).map((p) => ({
        ...p,
        is_suspended: byId.get(p.id)?.is_suspended ?? false,
        suspended_reason: byId.get(p.id)?.suspended_reason ?? "",
      }));
    },
  });

  const logQuery = useQuery({
    queryKey: ["moderation-log"],
    enabled: isAdmin,
    queryFn: async () => {
      const { data } = await supabase
        .from("moderation_log")
        .select("id, action, target_type, target_id, reason, created_at")
        .in("action", ["suspend", "unsuspend"])
        .order("created_at", { ascending: false })
        .limit(25);
      return data ?? [];
    },
  });

  const setSuspension = useMutation({
    mutationFn: async (m: { id: string; suspended: boolean; reason: string }) => {
      const { error } = await (
        supabase.rpc as unknown as (
          fn: string,
          args: Record<string, unknown>,
        ) => Promise<{ error: Error | null }>
      )("admin_set_suspension", {
        _user_id: m.id,
        _suspended: m.suspended,
        _reason: m.suspended ? m.reason.trim() || "No reason recorded" : "",
      });
      if (error) throw error;
      if (user) {
        await supabase.from("moderation_log").insert({
          actor_id: user.id,
          action: m.suspended ? "suspend" : "unsuspend",
          target_type: "profile",
          target_id: m.id,
          reason: m.suspended ? m.reason.trim() : "",
        });
      }
    },
    onSuccess: (_d, vars) => {
      toast.success(vars.suspended ? "Member suspended" : "Suspension lifted");
      setOpenId(null);
      setReason("");
      void qc.invalidateQueries({ queryKey: ["moderation-members"] });
      void qc.invalidateQueries({ queryKey: ["moderation-log"] });
      void qc.invalidateQueries({ queryKey: ["admin-members"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const members = membersQuery.data ?? [];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      if (filter === "suspended" && !m.is_suspended) return false;
      if (filter === "active" && m.is_suspended) return false;
      if (!q) return true;
      return `${m.display_name ?? ""} ${m.username ?? ""} ${m.company ?? ""} ${m.suspended_reason}`
        .toLowerCase()
        .includes(q);
    });
  }, [members, filter, search]);

  const suspendedCount = members.filter((m) => m.is_suspended).length;

  if (loading) return null;

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <main className="mx-auto max-w-md animate-fade-up px-4 py-20 text-center">
          <ShieldCheck className="mx-auto size-8 text-muted-foreground" />
          <h1 className="mt-4 text-xl font-semibold">Admins only</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Suspension status and reasons are private moderation data, visible to administrators only.
          </p>
          {!user && (
            <Button
              variant="hero"
              className="mt-4"
              onClick={() => void navigate({ to: "/auth", search: { next: "/moderation" } })}
            >
              Sign in
            </Button>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <main className="mx-auto max-w-4xl animate-fade-up px-4 py-10">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">Moderation desk</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">Suspensions</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Read via the admin-only security definer function — these fields are never exposed to
              members.{" "}
              <Link to="/admin" className="text-primary underline-offset-4 hover:underline">
                Back to admin console
              </Link>
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void membersQuery.refetch()}
            className="press"
          >
            <RefreshCw className={cn("size-4", membersQuery.isFetching && "animate-spin")} />
            Refresh
          </Button>
        </header>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {[
            { label: "Members", value: members.length },
            { label: "Suspended", value: suspendedCount },
            { label: "In good standing", value: members.length - suspendedCount },
          ].map((s) => (
            <div key={s.label} className="card-interactive rounded-xl border border-border bg-card p-4">
              <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                {s.label}
              </p>
              <p className="mt-2 text-2xl font-bold text-primary">{s.value}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, username, company or reason"
              className="pl-9"
            />
          </div>
          <div className="flex rounded-lg border border-border/60 p-1">
            {(["suspended", "active", "all"] as Filter[]).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "rounded-md px-3 py-1.5 font-mono text-xs capitalize transition-all duration-200",
                  filter === f
                    ? "bg-primary/15 text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <section className="mt-4 space-y-3">
          {membersQuery.isLoading && (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-20 animate-pulse rounded-xl border border-border/60 bg-card" />
              ))}
            </div>
          )}

          {membersQuery.isError && (
            <p className="rounded-xl border border-destructive/50 bg-destructive/10 p-4 text-sm">
              Could not load suspension data: {(membersQuery.error as Error).message}
            </p>
          )}

          {!membersQuery.isLoading && filtered.length === 0 && (
            <p className="rounded-xl border border-border/60 bg-card p-8 text-center text-sm text-muted-foreground">
              No members match this view.
            </p>
          )}

          {filtered.map((m) => (
            <article
              key={m.id}
              className={cn(
                "card-interactive rounded-xl border bg-card p-4",
                m.is_suspended ? "border-destructive/50" : "border-border/60",
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 font-semibold">
                    {m.display_name || m.username || "Unnamed member"}
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider",
                        m.is_suspended
                          ? "bg-destructive/15 text-destructive"
                          : "bg-primary/15 text-primary",
                      )}
                    >
                      {m.is_suspended ? "Suspended" : "Active"}
                    </span>
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                    @{m.username || "no-handle"}
                    {m.company ? ` · ${m.company}` : ""} · joined{" "}
                    {new Date(m.created_at).toLocaleDateString()}
                  </p>
                  {m.is_suspended && (
                    <p className="mt-2 flex items-start gap-2 rounded-lg bg-destructive/10 p-2 text-sm">
                      <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" />
                      <span>{m.suspended_reason || "No reason recorded"}</span>
                    </p>
                  )}
                </div>

                {m.is_suspended ? (
                  <Button
                    variant="outline"
                    size="sm"
                    className="press"
                    disabled={setSuspension.isPending}
                    onClick={() =>
                      setSuspension.mutate({ id: m.id, suspended: false, reason: "" })
                    }
                  >
                    <Undo2 className="size-4" /> Lift suspension
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    className="press text-destructive"
                    onClick={() => {
                      setOpenId(openId === m.id ? null : m.id);
                      setReason("");
                    }}
                  >
                    <Ban className="size-4" /> Suspend
                  </Button>
                )}
              </div>

              {openId === m.id && !m.is_suspended && (
                <div className="mt-3 animate-fade-up space-y-2 rounded-lg border border-border/60 bg-muted/30 p-3">
                  <Textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    rows={2}
                    placeholder="Reason for suspension (stored privately, admins only)"
                  />
                  <div className="flex gap-2">
                    <Button
                      variant="hero"
                      size="sm"
                      className="press"
                      disabled={setSuspension.isPending}
                      onClick={() =>
                        setSuspension.mutate({ id: m.id, suspended: true, reason })
                      }
                    >
                      Confirm suspension
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setOpenId(null)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </article>
          ))}
        </section>

        <section className="mt-10">
          <h2 className="text-lg font-bold">Recent suspension activity</h2>
          <div className="mt-3 overflow-hidden rounded-xl border border-border/60">
            {(logQuery.data ?? []).length === 0 && (
              <p className="p-4 text-sm text-muted-foreground">Nothing logged yet.</p>
            )}
            {(logQuery.data ?? []).map((l) => (
              <div
                key={l.id}
                className="flex flex-wrap items-center gap-2 border-b border-border/40 px-4 py-2 font-mono text-xs transition-colors last:border-0 hover:bg-muted/40"
              >
                <span className={l.action === "suspend" ? "text-destructive" : "text-primary"}>
                  {l.action}
                </span>
                <span className="text-muted-foreground">{l.target_id.slice(0, 8)}</span>
                {l.reason && <span className="text-muted-foreground">· {l.reason}</span>}
                <span className="ml-auto text-muted-foreground">
                  {new Date(l.created_at).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
