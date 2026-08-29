import { Link } from "@tanstack/react-router";
import { LogOut, Menu, ShieldCheck, User } from "lucide-react";
import { useState } from "react";

import logo from "@/assets/codeverse-logo.png";
import { AnnouncementBanner } from "@/components/AnnouncementBanner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

const links = [
  { to: "/", label: "Home", exact: true },
  { to: "/problems", label: "Problems" },
  { to: "/learn", label: "Learn" },
  { to: "/games", label: "Games" },
  { to: "/tier", label: "Tiers" },




  { to: "/leaderboard", label: "Leaderboard" },
  { to: "/interview-questions", label: "Questions" },
  { to: "/community", label: "Groups" },
  { to: "/blogs", label: "Experiences" },
  { to: "/notes", label: "Notes" },
  { to: "/bounties", label: "Bounties" },
  { to: "/referrals", label: "Referrals" },
] as const;

export function SiteHeader() {
  const { user, profile, signOut, isAdmin } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4">
        <Link to="/" className="flex shrink-0 items-center gap-2">
          <img src={logo} alt="CodeVerse logo" width={32} height={32} className="h-8 w-8" />
          <span className="font-mono text-lg font-bold tracking-tight">
            code<span className="text-primary">Verse</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-0.5 text-sm lg:flex">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="rounded-md px-3 py-2 text-muted-foreground transition-colors hover:text-foreground"
              activeOptions={{ exact: "exact" in l }}
              activeProps={{ className: "text-foreground" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              {isAdmin && (
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/admin">
                    <ShieldCheck className="size-4" />
                    <span className="hidden sm:inline">Admin</span>
                  </Link>
                </Button>
              )}
              <Button variant="ghost" size="sm" asChild>
                <Link to="/profile">
                  <User className="size-4" />
                  <span className="hidden sm:inline">
                    {profile?.display_name || profile?.username || "Profile"}
                  </span>
                </Link>
              </Button>
              <Button variant="ghost" size="icon-sm" onClick={() => void signOut()} aria-label="Sign out">
                <LogOut className="size-4" />
              </Button>
            </>
          ) : (
            <Button variant="hero" size="sm" asChild>
              <Link to="/auth" search={{ next: "/" }}>
                Sign in
              </Link>
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon-sm"
            className="lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
          >
            <Menu className="size-4" />
          </Button>
        </div>
      </div>

      <nav className={cn("border-t border-border/60 px-4 pb-3 lg:hidden", open ? "block" : "hidden")}>
        {links.map((l) => (
          <Link
            key={l.to}
            to={l.to}
            onClick={() => setOpen(false)}
            className="block rounded-md px-2 py-2 text-sm text-muted-foreground hover:text-foreground"
            activeProps={{ className: "text-foreground" }}
          >
            {l.label}
          </Link>
        ))}
      </nav>
      <AnnouncementBanner />
    </header>
  );
}
