import { useMemo, useState } from "react";
import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router";
import { toast } from "sonner";
import { Eye, EyeOff, Linkedin, Loader2, Lock, ShieldCheck } from "lucide-react";

import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — CodeVerse" },
      {
        name: "description",
        content:
          "Sign in to CodeVerse to submit solutions, climb the leaderboard, join developer groups and publish interview experiences.",
      },
      { property: "og:title", content: "Sign in — CodeVerse" },
      {
        property: "og:description",
        content: "Create your CodeVerse account to track progress and join the community.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  validateSearch: (search: Record<string, unknown>) => ({
    next: typeof search['next'] === "string" ? (search['next'] as string) : "/",
  }),
  component: AuthPage,
});

function scorePassword(pw: string) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return Math.min(score, 4);
}

const STRENGTH = [
  { label: "Too weak", bar: "bg-destructive", text: "text-destructive" },
  { label: "Weak", bar: "bg-destructive", text: "text-destructive" },
  { label: "Fair", bar: "bg-warning", text: "text-warning" },
  { label: "Strong", bar: "bg-primary", text: "text-primary" },
  { label: "Excellent", bar: "bg-success", text: "text-success" },
];

function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
  minLength,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete: string;
  minLength?: number;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={show ? "text" : "password"}
          required
          {...(minLength ? { minLength } : {})}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="pr-10"
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute inset-y-0 right-0 grid w-10 place-items-center text-muted-foreground transition-colors hover:text-foreground"
        >
          {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
    </div>
  );
}

function AuthPage() {
  const navigate = useNavigate();
  const { next } = useSearch({ from: "/auth" });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [busy, setBusy] = useState(false);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);

  const strength = useMemo(() => scorePassword(password), [password]);

  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/";
  const go = () => navigate({ to: safeNext });

  const signIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Welcome back");
    go();
  };

  const signUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (strength < 2) {
      toast.error("Pick a stronger password — mix length, cases, digits and symbols.");
      return;
    }
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}${safeNext}`,
        data: { display_name: displayName || email.split("@")[0] },
      },
    });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    if (!data.session) {
      setPendingEmail(email);
      toast.success("Check your inbox to confirm your email, then sign in.");
      return;
    }
    toast.success("Account created");
    go();
  };

  const google = async () => {
    sessionStorage.setItem("cv_next", safeNext);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}${safeNext}`,
      },
    });
    if (error) {
      toast.error("Google sign-in failed");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <div className="bg-hero-glow">
        <main className="mx-auto flex max-w-md flex-col px-4 py-16">
          <div className="animate-fade-up text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-3 py-1 text-xs text-primary">
              <ShieldCheck className="size-3.5" /> End-to-end TLS · hashed credentials · breach
              screening
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight">Join CodeVerse</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Submit solutions, earn points and share your interview story.
            </p>
          </div>

          {pendingEmail && (
            <div className="animate-fade-up mt-6 rounded-lg border border-primary/40 bg-primary/5 p-4 text-sm">
              <p className="font-medium">Confirm your email to finish</p>
              <p className="mt-1 text-muted-foreground">
                We sent a confirmation link to {pendingEmail}. Click it, then sign in — accounts
                stay locked until the email is confirmed.
              </p>
            </div>
          )}

          <Tabs
            defaultValue="signin"
            className="animate-fade-up card-interactive mt-8 rounded-2xl border border-border bg-card/80 p-6 shadow-panel backdrop-blur"
          >
            <TabsList className="w-full">
              <TabsTrigger value="signin" className="flex-1">
                Sign in
              </TabsTrigger>
              <TabsTrigger value="signup" className="flex-1">
                Create account
              </TabsTrigger>
            </TabsList>

            <TabsContent value="signin" className="animate-fade-up">
              <form className="space-y-4 pt-5" onSubmit={signIn}>
                <div className="space-y-2">
                  <Label htmlFor="si-email">Email</Label>
                  <Input
                    id="si-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <PasswordField
                  id="si-pass"
                  label="Password"
                  value={password}
                  onChange={setPassword}
                  autoComplete="current-password"
                />
                <Button type="submit" variant="hero" className="press w-full" disabled={busy}>
                  {busy && <Loader2 className="animate-spin" />} Sign in
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup" className="animate-fade-up">
              <form className="space-y-4 pt-5" onSubmit={signUp}>
                <div className="space-y-2">
                  <Label htmlFor="su-name">Display name</Label>
                  <Input
                    id="su-name"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Ada Lovelace"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="su-email">Email</Label>
                  <Input
                    id="su-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <PasswordField
                  id="su-pass"
                  label="Password"
                  value={password}
                  onChange={setPassword}
                  autoComplete="new-password"
                  minLength={8}
                />
                <div className="space-y-1.5">
                  <div className="flex gap-1">
                    {[0, 1, 2, 3].map((i) => (
                      <span
                        key={i}
                        className={cn(
                          "h-1 flex-1 rounded-full transition-all duration-300",
                          password && i < strength
                            ? STRENGTH[strength]!.bar
                            : "bg-muted",
                        )}
                      />
                    ))}
                  </div>
                  <p
                    className={cn(
                      "text-xs transition-colors",
                      password ? STRENGTH[strength]!.text : "text-muted-foreground",
                    )}
                  >
                    {password
                      ? STRENGTH[strength]!.label
                      : "Use 12+ characters with cases, digits and a symbol."}
                  </p>
                </div>
                <Button type="submit" variant="hero" className="press w-full" disabled={busy}>
                  {busy && <Loader2 className="animate-spin" />} Create account
                </Button>
              </form>
            </TabsContent>

            <div className="mt-6 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="h-px flex-1 bg-border" />
              or
              <span className="h-px flex-1 bg-border" />
            </div>
            <Button variant="outline" className="press mt-4 w-full" onClick={google}>
              Continue with Google
            </Button>

            <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
              <Lock className="size-3" /> Passwords are salted-hashed and checked against known
              breach lists — never stored in plain text.
            </p>

            <div className="mt-4 rounded-lg border border-primary/30 bg-primary/5 p-3">
              <p className="flex items-center gap-2 text-sm font-medium">
                <Linkedin className="size-4 text-primary" /> Link your LinkedIn after sign-in
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Add your LinkedIn profile, skills and target companies on your profile page — Verse
                then recommends problems and a weekly plan matched to your background.
              </p>
            </div>
          </Tabs>
        </main>
      </div>
    </div>
  );
}
