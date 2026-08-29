import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Crown, Download, Linkedin, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { SiteHeader } from "@/components/SiteHeader";
import { VerseAgent } from "@/components/VerseAgent";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { buildRoadmap, type Roadmap } from "@/lib/ai.functions";
import { fetchLinkedInProfile } from "@/lib/linkedin.functions";
import { askVerse, tierCoachPrompt, tierProgress, type TierStats } from "@/lib/tiers";
import { cn } from "@/lib/utils";


export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Your profile — CodeVerse" },
      {
        name: "description",
        content:
          "Manage your CodeVerse profile, link your LinkedIn for personalised coding recommendations, and review your submission history.",
      },
      { property: "og:title", content: "Your profile — CodeVerse" },
      {
        property: "og:description",
        content: "Track your solved problems, points and AI-personalised prep plan on CodeVerse.",
      },
    ],
  }),
  component: ProfilePage,
});

const levels = ["Student", "Fresher", "0-2 years", "2-5 years", "5+ years"];

function ProfilePage() {
  const { user, profile, refreshProfile, loading, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState("");
  const [company, setCompany] = useState("");
  const [bio, setBio] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [headline, setHeadline] = useState("");
  const [skills, setSkills] = useState("");
  const [level, setLevel] = useState("Student");
  const [targets, setTargets] = useState("");
  const [experience, setExperience] = useState<
    { title: string; company: string; duration: string }[]
  >([]);
  const [plan, setPlan] = useState<Roadmap | null>(null);


  useEffect(() => {
    if (profile) {
      setDisplayName(profile.display_name);
      setCompany(profile.company);
      setBio(profile.bio);
      setLinkedinUrl(profile.linkedin_url ?? "");
      setHeadline(profile.headline ?? "");
      setSkills((profile.skills ?? []).join(", "));
      setLevel(profile.experience_level || "Student");
      setTargets(profile.target_companies ?? "");
    }
  }, [profile]);

  const { data: subs } = useQuery({
    queryKey: ["my-submissions", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("submissions")
        .select("id, problem_title, problem_slug, difficulty, language, verdict, score, points, created_at")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data ?? [];
    },
  });

  const save = async () => {
    if (!user) return;
    const { error } = await supabase
      .from("profiles")
      .update({ display_name: displayName, company, bio })
      .eq("id", user.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    await refreshProfile();
    toast.success("Profile saved");
  };

  const fetchProfile = useServerFn(fetchLinkedInProfile);
  const fetchLi = useMutation({
    mutationFn: () => fetchProfile({ data: { url: linkedinUrl.trim() } }),
    onSuccess: async (li) => {
      setHeadline(li.headline);
      setSkills(li.skills.join(", "));
      setLevel(li.experienceLevel);
      setTargets(li.targetCompanies);
      setExperience(li.experience);
      if (li.fullName) setDisplayName(li.fullName);
      if (!user) return;
      const { error } = await supabase
        .from("profiles")
        .update({
          linkedin_url: linkedinUrl.trim(),
          headline: li.headline,
          skills: li.skills,
          experience_level: li.experienceLevel,
          target_companies: li.targetCompanies,
          ...(li.fullName ? { display_name: li.fullName } : {}),
          ...(li.avatarUrl ? { avatar_url: li.avatarUrl } : {}),
          ...(li.currentCompany ? { company: li.currentCompany } : {}),
          ...(li.about && !bio ? { bio: li.about } : {}),
        })
        .eq("id", user.id);
      if (error) {
        toast.error(error.message);
        return;
      }
      await refreshProfile();
      toast.success("Fetched from LinkedIn");

    },
    onError: (e: Error) => toast.error(e.message),
  });

  const roadmap = useServerFn(buildRoadmap);
  const generate = useMutation({
    mutationFn: () =>
      roadmap({
        data: {
          headline,
          linkedinUrl,
          skills: skills
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          experienceLevel: level,
          targetCompanies: targets,
          solved: (subs ?? [])
            .filter((s) => s.verdict === "Accepted")
            .map((s) => ({ title: s.problem_title, difficulty: s.difficulty })),
        },
      }),
    onSuccess: setPlan,
    onError: (e: Error) => toast.error(e.message),
  });

  if (!loading && !user) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <main className="mx-auto max-w-md px-4 py-20 text-center">
          <p className="text-sm text-muted-foreground">Sign in to view your profile.</p>
          <Button
            variant="hero"
            className="mt-4"
            onClick={() => void navigate({ to: "/auth", search: { next: "/profile" } })}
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
      <main className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-3xl font-bold tracking-tight">Your profile</h1>
        <p className="mt-1 font-mono text-xs text-muted-foreground">
          @{profile?.username}
          {isAdmin && <span className="ml-2 text-accent">· admin</span>}
        </p>

        <TierCard subs={subs ?? []} />



        <div className="mt-8 space-y-4 rounded-xl border border-border bg-card p-5">
          <div className="space-y-2">
            <Label htmlFor="dn">Display name</Label>
            <Input id="dn" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="co">Company / college</Label>
            <Input id="co" value={company} onChange={(e) => setCompany(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bio">Bio</Label>
            <Textarea id="bio" value={bio} onChange={(e) => setBio(e.target.value)} />
          </div>
          <Button variant="hero" onClick={() => void save()}>
            Save profile
          </Button>
        </div>

        <section
          id="linkedin"
          className="mt-8 space-y-4 rounded-xl border border-primary/30 bg-card p-5"
        >
          <div className="flex items-center gap-2">
            <Linkedin className="size-5 text-primary" />
            <h2 className="text-lg font-semibold">Connect your LinkedIn</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            Paste your public LinkedIn profile URL — CodeVerse reads your headline, skills and
            experience straight from LinkedIn, then Verse tailors problems and a weekly plan to you.
          </p>
          <div className="space-y-2">
            <Label htmlFor="li">LinkedIn profile URL</Label>
            <div className="flex gap-2">
              <Input
                id="li"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://www.linkedin.com/in/your-handle"
              />
              <Button
                variant="outline"
                onClick={() => fetchLi.mutate()}
                disabled={fetchLi.isPending || !linkedinUrl}
              >
                {fetchLi.isPending ? <Loader2 className="animate-spin" /> : <Download />} Fetch
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Your profile must be public for LinkedIn to return the details.
            </p>
          </div>

          {(headline || skills) && (
            <div className="space-y-3 rounded-lg border border-border bg-background/60 p-4">
              <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                Fetched from LinkedIn
              </p>
              <p className="text-sm font-medium">{headline || "—"}</p>
              <div className="flex flex-wrap gap-1.5">
                {skills
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean)
                  .map((s) => (
                    <span
                      key={s}
                      className="rounded-full border border-primary/40 px-2 py-0.5 font-mono text-xs text-primary"
                    >
                      {s}
                    </span>
                  ))}
              </div>
              <p className="font-mono text-xs text-muted-foreground">
                Experience: {level}
                {targets && ` · Companies: ${targets}`}
              </p>
              {experience.length > 0 && (
                <ul className="space-y-1 border-t border-border pt-3">
                  {experience.map((e) => (
                    <li key={`${e.title}-${e.company}`} className="text-xs text-muted-foreground">
                      <span className="text-foreground">{e.title}</span>
                      {e.company && ` · ${e.company}`}
                      {e.duration && ` · ${e.duration}`}
                    </li>
                  ))}
                </ul>
              )}

            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <Button
              variant="hero"
              onClick={() => generate.mutate()}
              disabled={generate.isPending || !headline}
            >
              {generate.isPending ? <Loader2 className="animate-spin" /> : <Sparkles />} Get my AI plan
            </Button>
          </div>
        </section>


        {plan && (
          <section className="mt-6 space-y-4 rounded-xl border border-border bg-card p-5">
            <h2 className="text-lg font-semibold">Your personalised plan</h2>
            <p className="text-sm text-foreground/90">{plan.summary}</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <h3 className="font-mono text-xs uppercase tracking-widest text-success">
                  Strengths
                </h3>
                <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                  {plan.strengths.map((s) => (
                    <li key={s}>· {s}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-mono text-xs uppercase tracking-widest text-destructive">
                  Gaps
                </h3>
                <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                  {plan.gaps.map((s) => (
                    <li key={s}>· {s}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div>
              <h3 className="font-mono text-xs uppercase tracking-widest text-primary">
                Recommended problems
              </h3>
              <ul className="mt-2 space-y-2 text-sm">
                {plan.recommendedProblems.map((p) => (
                  <li key={p.title} className="rounded-lg border border-border px-3 py-2">
                    <span className="font-medium">{p.title}</span>{" "}
                    <span className="font-mono text-xs text-muted-foreground">{p.difficulty}</span>
                    <p className="text-muted-foreground">{p.why}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-mono text-xs uppercase tracking-widest text-accent">
                Weekly plan
              </h3>
              <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                {plan.weeklyPlan.map((d) => (
                  <li key={d.day}>
                    <span className="text-foreground">{d.day}:</span> {d.task}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <h2 className="mt-10 text-lg font-semibold">Recent submissions</h2>
        <div className="mt-4 space-y-2">
          {(subs?.length ?? 0) === 0 && (
            <p className="text-sm text-muted-foreground">
              Nothing yet —{" "}
              <Link to="/problems" className="text-primary hover:underline">
                solve a problem
              </Link>
              .
            </p>
          )}
          {subs?.map((s) => (
            <div
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-card px-4 py-3 text-sm"
            >
              <Link
                to="/problems/$slug"
                params={{ slug: s.problem_slug }}
                className="font-medium hover:text-primary"
              >
                {s.problem_title || s.problem_slug}
              </Link>
              <span className="font-mono text-xs text-muted-foreground">
                {s.language} · score {s.score} ·{" "}
                <span className={s.verdict === "Accepted" ? "text-success" : "text-destructive"}>
                  {s.verdict}
                </span>
              </span>
            </div>
          ))}
        </div>
      </main>

      <VerseAgent context="Member profile page — tier progression, LinkedIn-based roadmap and submission history." />
    </div>

  );
}

type SubRow = {
  problem_slug: string;
  difficulty: string | null;
  verdict: string | null;
  points: number | null;
};

function TierCard({ subs }: { subs: SubRow[] }) {
  const best = new Map<string, { difficulty: string; points: number }>();
  for (const s of subs) {
    if (s.verdict !== "Accepted") continue;
    const prev = best.get(s.problem_slug);
    if (!prev || (s.points ?? 0) > prev.points) {
      best.set(s.problem_slug, { difficulty: s.difficulty ?? "", points: s.points ?? 0 });
    }
  }
  const rows = [...best.values()];
  const count = (d: string) => rows.filter((r) => r.difficulty.toLowerCase() === d).length;
  const stats: TierStats = {
    points: rows.reduce((a, r) => a + r.points, 0),
    solved: rows.length,
    easy: count("easy"),
    medium: count("medium"),
    hard: count("hard"),
  };
  const { tier, next, pointsToNext, percent } = tierProgress(stats.points);

  return (
    <section className="mt-6 rounded-xl border border-primary/30 bg-card p-5 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className={cn("flex items-center gap-2 text-lg font-bold", tier.color)}>
          <Crown className="size-5" />
          {tier.name}
        </p>
        <span className="font-mono text-sm text-muted-foreground">
          {stats.points} pts · {stats.solved} solved
        </span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary transition-all duration-700" style={{ width: `${percent}%` }} />
      </div>
      <p className="mt-2 font-mono text-xs text-muted-foreground">
        {next ? `${pointsToNext} points to ${next.name}` : "Top tier reached."}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="hero" size="sm" onClick={() => askVerse(tierCoachPrompt(stats))}>
          <Sparkles className="size-4" /> Ask Verse how to level up
        </Button>
        <Button variant="outline" size="sm" asChild>
          <Link to="/tier">See all tiers & perks</Link>
        </Button>
      </div>
    </section>
  );
}
