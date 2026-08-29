import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Gamepad2, Plus, RotateCcw, Save, Trash2, Trophy } from "lucide-react";
import { toast } from "sonner";

import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { usePlatformConfig } from "@/hooks/usePlatformConfig";
import { supabase } from "@/integrations/supabase/client";
import { GAME_IDS } from "@/lib/games-scores";
import {
  CONFIG_KEY_GAME_WEIGHTS,
  CONFIG_KEY_TIERS,
  DEFAULT_GAME_WEIGHTS,
  DEFAULT_TIER_LADDER,
  GAME_LABELS,
  gameDifficulties,
  gameWeightsSchema,
  normaliseLadder,
  tierLadderSchema,
  type EditableTier,
  type GameWeights,
} from "@/lib/platform-config";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin-config")({
  head: () => {
    const title = "Tier & game settings — CodeVerse admin";
    const description =
      "Admin controls for the CodeVerse tier ladder, tier perks and the difficulty and points weighting applied to every arcade game.";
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
  component: AdminConfigPage,
});

const COLORS = [
  "text-amber-600",
  "text-slate-300",
  "text-yellow-400",
  "text-cyan-300",
  "text-sky-300",
  "text-fuchsia-400",
  "text-emerald-400",
  "text-rose-400",
];

function AdminConfigPage() {
  const { user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: config, isLoading } = usePlatformConfig();

  const [ladder, setLadder] = useState<EditableTier[]>(DEFAULT_TIER_LADDER);
  const [weights, setWeights] = useState<GameWeights>(DEFAULT_GAME_WEIGHTS);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!config) return;
    setLadder(config.ladder);
    setWeights(config.weights);
  }, [config]);

  useEffect(() => {
    if (!loading && !isAdmin) void navigate({ to: "/" });
  }, [loading, isAdmin, navigate]);

  if (loading || !isAdmin) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <div className="mx-auto max-w-3xl px-4 py-24 text-center text-muted-foreground">
          {loading ? "Checking access…" : "Admins only."}
        </div>
      </div>
    );
  }

  const save = async (key: string, value: unknown) => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from("platform_config")
      .upsert({ key, value: value as never, updated_by: user.id }, { onConflict: "key" });
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    await qc.invalidateQueries({ queryKey: ["platform-config"] });
    toast.success("Settings saved");
  };

  const saveLadder = async () => {
    const cleaned = normaliseLadder(
      ladder.map((t) => ({ ...t, perks: t.perks.filter((p) => p.trim().length > 0) })),
    );
    const parsed = tierLadderSchema.safeParse(cleaned);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Invalid tier ladder");
      return;
    }
    const ids = new Set(cleaned.map((t) => t.id));
    if (ids.size !== cleaned.length) {
      toast.error("Tier IDs must be unique");
      return;
    }
    setLadder(cleaned);
    await save(CONFIG_KEY_TIERS, cleaned);
  };

  const saveWeights = async () => {
    const parsed = gameWeightsSchema.safeParse(weights);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Invalid weighting");
      return;
    }
    await save(CONFIG_KEY_GAME_WEIGHTS, weights);
  };

  const updateTier = (idx: number, patch: Partial<EditableTier>) =>
    setLadder((prev) => prev.map((t, i) => (i === idx ? { ...t, ...patch } : t)));

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 py-10">
        <Link
          to="/admin"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to admin console
        </Link>

        <h1 className="mt-4 text-3xl font-bold tracking-tight">Tier &amp; game settings</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Edit the tier ladder and its perks, and tune the difficulty and points weighting applied
          to every arcade run. Weighting is enforced server-side when a result is recorded.
        </p>

        {isLoading ? (
          <p className="mt-10 text-muted-foreground">Loading settings…</p>
        ) : (
          <Tabs defaultValue="tiers" className="mt-8">
            <TabsList>
              <TabsTrigger value="tiers" className="gap-2">
                <Trophy className="h-4 w-4" /> Tier ladder
              </TabsTrigger>
              <TabsTrigger value="games" className="gap-2">
                <Gamepad2 className="h-4 w-4" /> Game weighting
              </TabsTrigger>
            </TabsList>

            <TabsContent value="tiers" className="mt-6 space-y-4">
              <div className="flex flex-wrap gap-2">
                <Button onClick={saveLadder} disabled={saving} className="gap-2">
                  <Save className="h-4 w-4" /> Save ladder
                </Button>
                <Button
                  variant="outline"
                  className="gap-2"
                  onClick={() =>
                    setLadder((prev) => [
                      ...prev,
                      {
                        id: `tier-${prev.length + 1}`,
                        name: "New tier",
                        minPoints: (prev[prev.length - 1]?.minPoints ?? 0) + 1000,
                        color: "text-emerald-400",
                        blurb: "",
                        perks: [""],
                      },
                    ])
                  }
                >
                  <Plus className="h-4 w-4" /> Add tier
                </Button>
                <Button
                  variant="ghost"
                  className="gap-2"
                  onClick={() => setLadder(DEFAULT_TIER_LADDER)}
                >
                  <RotateCcw className="h-4 w-4" /> Reset to defaults
                </Button>
              </div>

              {ladder.map((tier, idx) => (
                <div
                  key={`${tier.id}-${idx}`}
                  className="rounded-xl border border-border/60 bg-card/50 p-5"
                >
                  <div className="grid gap-3 sm:grid-cols-4">
                    <label className="text-sm">
                      <span className="text-muted-foreground">Tier ID</span>
                      <Input
                        value={tier.id}
                        onChange={(e) => updateTier(idx, { id: e.target.value })}
                        className="mt-1"
                      />
                    </label>
                    <label className="text-sm">
                      <span className="text-muted-foreground">Name</span>
                      <Input
                        value={tier.name}
                        onChange={(e) => updateTier(idx, { name: e.target.value })}
                        className="mt-1"
                      />
                    </label>
                    <label className="text-sm">
                      <span className="text-muted-foreground">Min points</span>
                      <Input
                        type="number"
                        min={0}
                        value={tier.minPoints}
                        onChange={(e) =>
                          updateTier(idx, { minPoints: Number(e.target.value) || 0 })
                        }
                        className="mt-1"
                      />
                    </label>
                    <label className="text-sm">
                      <span className="text-muted-foreground">Colour</span>
                      <select
                        value={tier.color}
                        onChange={(e) => updateTier(idx, { color: e.target.value })}
                        className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                      >
                        {[...new Set([tier.color, ...COLORS])].map((c) => (
                          <option key={c} value={c}>
                            {c.replace("text-", "")}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <label className="mt-3 block text-sm">
                    <span className="text-muted-foreground">Blurb</span>
                    <Textarea
                      value={tier.blurb}
                      rows={2}
                      onChange={(e) => updateTier(idx, { blurb: e.target.value })}
                      className="mt-1"
                    />
                  </label>

                  <div className="mt-4">
                    <p className={cn("text-sm font-medium", tier.color)}>Perks</p>
                    <div className="mt-2 space-y-2">
                      {tier.perks.map((perk, pIdx) => (
                        <div key={pIdx} className="flex gap-2">
                          <Input
                            value={perk}
                            onChange={(e) =>
                              updateTier(idx, {
                                perks: tier.perks.map((p, i) =>
                                  i === pIdx ? e.target.value : p,
                                ),
                              })
                            }
                          />
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              updateTier(idx, {
                                perks: tier.perks.filter((_, i) => i !== pIdx),
                              })
                            }
                            aria-label="Remove perk"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-2"
                        onClick={() => updateTier(idx, { perks: [...tier.perks, ""] })}
                      >
                        <Plus className="h-4 w-4" /> Add perk
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="gap-2 text-destructive"
                        onClick={() => setLadder((prev) => prev.filter((_, i) => i !== idx))}
                      >
                        <Trash2 className="h-4 w-4" /> Delete tier
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </TabsContent>

            <TabsContent value="games" className="mt-6 space-y-4">
              <div className="flex flex-wrap gap-2">
                <Button onClick={saveWeights} disabled={saving} className="gap-2">
                  <Save className="h-4 w-4" /> Save weighting
                </Button>
                <Button
                  variant="ghost"
                  className="gap-2"
                  onClick={() => setWeights(DEFAULT_GAME_WEIGHTS)}
                >
                  <RotateCcw className="h-4 w-4" /> Reset to defaults
                </Button>
              </div>

              <div className="overflow-x-auto rounded-xl border border-border/60">
                <table className="w-full text-sm">
                  <thead className="bg-muted/40 text-left text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3 font-medium">Game</th>
                      <th className="px-4 py-3 font-medium">Difficulty</th>
                      <th className="px-4 py-3 font-medium">Points multiplier</th>
                      <th className="px-4 py-3 font-medium">Max points / round</th>
                    </tr>
                  </thead>
                  <tbody>
                    {GAME_IDS.map((id) => {
                      const w = weights[id] ?? DEFAULT_GAME_WEIGHTS[id];
                      const set = (patch: Partial<typeof w>) =>
                        setWeights((prev) => ({ ...prev, [id]: { ...w, ...patch } }));
                      return (
                        <tr key={id} className="border-t border-border/50">
                          <td className="px-4 py-3 font-medium">{GAME_LABELS[id]}</td>
                          <td className="px-4 py-3">
                            <select
                              value={w.difficulty}
                              onChange={(e) =>
                                set({ difficulty: e.target.value as typeof w.difficulty })
                              }
                              className="h-9 rounded-md border border-input bg-background px-2"
                            >
                              {gameDifficulties.map((d) => (
                                <option key={d} value={d}>
                                  {d}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-3">
                            <Input
                              type="number"
                              step="0.1"
                              min={0.1}
                              max={10}
                              value={w.multiplier}
                              onChange={(e) =>
                                set({ multiplier: Number(e.target.value) || 0.1 })
                              }
                              className="h-9 w-28"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <Input
                              type="number"
                              min={1}
                              max={2000}
                              value={w.maxPerRound}
                              onChange={(e) =>
                                set({ maxPerRound: Number(e.target.value) || 1 })
                              }
                              className="h-9 w-28"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-muted-foreground">
                Recorded score = raw run score × multiplier, capped at rounds × max points per
                round. Difficulty is shown to players on the arcade cards.
              </p>
            </TabsContent>
          </Tabs>
        )}
      </main>
    </div>
  );
}
