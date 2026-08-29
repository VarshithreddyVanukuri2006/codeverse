import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Briefcase, ExternalLink, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { SiteHeader } from "@/components/SiteHeader";
import { VerseAgent } from "@/components/VerseAgent";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/referrals")({
  head: () => ({
    meta: [
      { title: "Referral Board — CodeVerse" },
      {
        name: "description",
        content:
          "Members already inside top companies post referral seats here. Find an open referral, apply with your CodeVerse profile and skip the resume black hole.",
      },
      { property: "og:title", content: "Referral Board — CodeVerse" },
      {
        property: "og:description",
        content: "Community referral seats from developers already inside the company.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ReferralsPage,
});

type Referral = {
  id: string;
  author_id: string;
  company: string;
  role_title: string;
  location: string;
  description: string;
  apply_link: string;
  seats: number;
  open: boolean;
  created_at: string;
};

function ReferralsPage() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [openForm, setOpenForm] = useState(false);
  const [form, setForm] = useState({
    company: "",
    role_title: "",
    location: "Remote",
    description: "",
    apply_link: "",
    seats: 1,
  });

  const { data } = useQuery({
    queryKey: ["referrals"],
    queryFn: async () => {
      const { data: rows, error } = await supabase
        .from("referrals")
        .select(
          "id, author_id, company, role_title, location, description, apply_link, seats, open, created_at",
        )
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) throw error;
      const ids = [...new Set((rows ?? []).map((r) => r.author_id))];
      const { data: profiles } = ids.length
        ? await supabase.from("profiles").select("id, username, display_name").in("id", ids)
        : { data: [] };
      const names = new Map(
        (profiles ?? []).map((p) => [p.id, p.display_name || p.username || "member"]),
      );
      return { rows: (rows ?? []) as Referral[], names };
    },
  });

  const create = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Sign in first");
      const { error } = await supabase.from("referrals").insert({
        author_id: user.id,
        company: form.company.trim(),
        role_title: form.role_title.trim(),
        location: form.location.trim() || "Remote",
        description: form.description.trim(),
        apply_link: form.apply_link.trim(),
        seats: Number(form.seats) || 1,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Referral posted");
      setOpenForm(false);
      setForm({
        company: "",
        role_title: "",
        location: "Remote",
        description: "",
        apply_link: "",
        seats: 1,
      });
      void qc.invalidateQueries({ queryKey: ["referrals"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("referrals").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Referral removed");
      void qc.invalidateQueries({ queryKey: ["referrals"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Referral board</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Real referral seats offered by members already inside the company.
            </p>
          </div>
          <Button
            variant="hero"
            onClick={() =>
              user
                ? setOpenForm((v) => !v)
                : void navigate({ to: "/auth", search: { next: "/referrals" } })
            }
          >
            <Plus className="size-4" /> Offer a referral
          </Button>
        </div>

        {openForm && (
          <div className="mt-6 grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-2">
            <Input
              placeholder="Company"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
            />
            <Input
              placeholder="Role title"
              value={form.role_title}
              onChange={(e) => setForm({ ...form, role_title: e.target.value })}
            />
            <Input
              placeholder="Location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
            <Input
              placeholder="Apply link (optional)"
              value={form.apply_link}
              onChange={(e) => setForm({ ...form, apply_link: e.target.value })}
            />
            <Textarea
              className="sm:col-span-2"
              rows={3}
              placeholder="Who should ping you, what you look for…"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <div className="flex gap-3 sm:col-span-2">
              <Input
                type="number"
                className="max-w-28"
                value={form.seats}
                onChange={(e) => setForm({ ...form, seats: Number(e.target.value) })}
              />
              <Button
                variant="accent"
                disabled={!form.company.trim() || !form.role_title.trim() || create.isPending}
                onClick={() => create.mutate()}
              >
                Publish
              </Button>
            </div>
          </div>
        )}

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {data?.rows.map((r) => (
            <div key={r.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="flex items-center gap-2 font-semibold">
                    <Briefcase className="size-4 text-primary" /> {r.company}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {r.role_title} · {r.location}
                  </p>
                </div>
                {(isAdmin || user?.id === r.author_id) && (
                  <Button variant="ghost" size="icon-sm" onClick={() => remove.mutate(r.id)}>
                    <Trash2 className="size-4" />
                  </Button>
                )}
              </div>
              {r.description && <p className="mt-3 text-sm">{r.description}</p>}
              <div className="mt-3 flex items-center justify-between font-mono text-xs text-muted-foreground">
                <span>
                  {r.seats} seat{r.seats === 1 ? "" : "s"} · by{" "}
                  {data.names.get(r.author_id) ?? "member"}
                </span>
                {r.apply_link && (
                  <a
                    href={r.apply_link}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-primary hover:underline"
                  >
                    Apply <ExternalLink className="size-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
          {data && data.rows.length === 0 && (
            <p className="text-sm text-muted-foreground">No referrals posted yet.</p>
          )}
        </div>
      </main>
      <VerseAgent />
    </div>
  );
}
