import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowDown, ArrowUp, Bug, Check, Gamepad2, RotateCcw, Timer, Trophy, X, Zap } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { SiteHeader } from "@/components/SiteHeader";
import { VerseAgent } from "@/components/VerseAgent";
import { GameLeaderboard } from "@/components/GameLeaderboard";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { isWin } from "@/lib/games-scores";
import { recordGameResult } from "@/lib/games-scores.functions";
import { bigOItems, bugItems, scrambleItems, traceItems, type BigOItem } from "@/lib/games";
import { bitItems, dsItems, makeBaseRound, regexItems, sprintLines } from "@/lib/games-extra";
import { cn } from "@/lib/utils";


export const Route = createFileRoute("/games")({
  head: () => {
    const title = "Coding games — learn by playing | CodeVerse";
    const description =
      "Four fast browser games that build real coding instinct: Big-O Blitz, Trace It output prediction, Bug Hunt and Code Scramble. No setup, instant feedback, explanations for every answer.";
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
  component: GamesPage,
});

import type { GameId } from "@/lib/games-scores";

export type FinishPayload = {
  score: number;
  rounds: number;
  correct: number;
  bestStreak: number;
  durationMs: number;
};
type OnFinish = (p: FinishPayload) => void;

const GAMES: { id: GameId; name: string; tagline: string; skill: string }[] = [
  { id: "bigo", name: "Big-O Blitz", tagline: "Guess the complexity before the clock runs out", skill: "Complexity analysis" },
  { id: "trace", name: "Trace It", tagline: "Predict exactly what the program prints", skill: "Mental execution" },
  { id: "bug", name: "Bug Hunt", tagline: "Spot the one broken line", skill: "Debugging" },
  { id: "scramble", name: "Code Scramble", tagline: "Reorder shuffled lines into working code", skill: "Algorithm structure" },
  { id: "regex", name: "Regex Ranger", tagline: "Decode patterns before they decode you", skill: "Regular expressions" },
  { id: "ds", name: "Data Structure Duel", tagline: "Pick the perfect structure for the scenario", skill: "Design instinct" },
  { id: "bits", name: "Bitwise Boss", tagline: "Read one-line bit tricks at a glance", skill: "Bit manipulation" },
  { id: "sprint", name: "Syntax Sprint", tagline: "Retype real code as fast as your fingers allow", skill: "Typing & syntax" },
  { id: "binary", name: "Binary Blitz", tagline: "Convert bases in your head against the clock", skill: "Number systems" },
];


function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

function GamesPage() {
  const [active, setActive] = useState<GameId>("bigo");
  const { user } = useAuth();
  const record = useServerFn(recordGameResult);
  const [refreshKey, setRefreshKey] = useState(0);
  const [lastResult, setLastResult] = useState<{ won: boolean; score: number } | null>(null);

  useEffect(() => {
    setLastResult(null);
  }, [active]);

  const onFinish = useCallback<OnFinish>(
    (p) => {
      setLastResult({ won: isWin(p.correct, p.rounds), score: p.score });
      if (!user) return;
      void record({ data: { gameId: active, ...p } })
        .then(() => setRefreshKey((k) => k + 1))
        .catch(() => undefined);
    },
    [active, record, user],
  );

  const activeGame = GAMES.find((g) => g.id === active)!;

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <main className="mx-auto max-w-4xl px-4 py-12">
        <header className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">Arcade</p>
          <h1 className="mt-3 flex items-center gap-3 text-4xl font-bold tracking-tight">
            <Gamepad2 className="size-8 text-primary" />
            Coding games
          </h1>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Reading about code builds knowledge; reacting to code builds instinct. Each game is short,
            scored, and explains every answer — play a round between problems to sharpen the reflexes
            interviews actually test.
          </p>
        </header>

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {GAMES.map((g) => (
            <button
              key={g.id}
              onClick={() => setActive(g.id)}
              className={cn(
                "rounded-lg border p-4 text-left transition-colors",
                active === g.id
                  ? "border-primary bg-primary/5"
                  : "border-border/60 hover:border-border hover:bg-muted/40",
              )}
            >
              <p className="font-mono text-sm font-bold">{g.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">{g.tagline}</p>
              <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-primary">{g.skill}</p>
            </button>
          ))}
        </div>

        <section className="mt-8 rounded-xl border border-border/60 bg-card p-5">
          {active === "bigo" && (
            <QuizGame key="bigo" pool={bigOItems} limit={20} onFinish={onFinish} prompt="What is the time complexity of this snippet?" />
          )}
          {active === "trace" && (
            <QuizGame
              key="trace"
              pool={traceItems}
              limit={30}
              onFinish={onFinish}
              prompt={(i) => `What does this ${i.lang ?? ""} snippet print?`}
            />
          )}
          {active === "bug" && <BugHunt onFinish={onFinish} />}
          {active === "scramble" && <Scramble onFinish={onFinish} />}
          {active === "regex" && (
            <QuizGame key="regex" pool={regexItems} limit={25} onFinish={onFinish} prompt="Read the pattern, then pick the right answer." />
          )}
          {active === "ds" && (
            <QuizGame key="ds" pool={dsItems} limit={25} onFinish={onFinish} prompt="Which data structure wins here?" />
          )}
          {active === "bits" && (
            <QuizGame key="bits" pool={bitItems} limit={20} onFinish={onFinish} prompt="What does this bit trick do?" />
          )}
          {active === "sprint" && <SyntaxSprint onFinish={onFinish} />}
          {active === "binary" && <BinaryBlitz onFinish={onFinish} />}
        </section>

        {lastResult && (
          <div
            className={cn(
              "mt-4 rounded-lg border px-4 py-3 font-mono text-sm",
              lastResult.won
                ? "border-primary bg-primary/10 text-primary"
                : "border-destructive/60 bg-destructive/10 text-destructive",
            )}
          >
            {lastResult.won ? "WIN" : "LOSS"} · {lastResult.score} points{" "}
            <span className="text-muted-foreground">
              {user ? "— recorded to the global leaderboard." : "— sign in to save this run."}
            </span>
          </div>
        )}

        <GameLeaderboard gameId={active} gameName={activeGame.name} refreshKey={refreshKey} />

        <p className="mt-8 text-sm text-muted-foreground">
          Warmed up?{" "}
          <Link to="/problems" className="text-primary underline-offset-4 hover:underline">
            Solve a real problem
          </Link>{" "}
          or{" "}
          <Link to="/learn" className="text-primary underline-offset-4 hover:underline">
            follow the learning path
          </Link>
          .
        </p>
      </main>

      <VerseAgent context="Coding games arcade" />
    </div>
  );
}

/* ---------------- Quiz-style games (Big-O Blitz + Trace It) ---------------- */

function QuizGame({
  pool,
  prompt,
  limit,
  onFinish,
}: {
  pool: (BigOItem & { lang?: string })[];
  prompt: string | ((item: BigOItem & { lang?: string }) => string);
  limit: number;
  onFinish: OnFinish;
}) {
  const [round, setRound] = useState(0);
  const [order, setOrder] = useState(() => shuffle(pool.map((_, i) => i)));
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [seconds, setSeconds] = useState(limit);
  const [done, setDone] = useState(false);
  const [correct, setCorrect] = useState(0);
  const startedAt = useRef(Date.now());
  const reported = useRef(false);

  const item = pool[order[round % order.length]!]!;

  useEffect(() => {
    if (!done || reported.current) return;
    reported.current = true;
    onFinish({
      score,
      rounds: order.length,
      correct,
      bestStreak: best,
      durationMs: Date.now() - startedAt.current,
    });
  }, [done, score, correct, best, order.length, onFinish]);


  useEffect(() => {
    if (picked !== null || done) return;
    if (seconds <= 0) {
      setPicked(-1);
      setStreak(0);
      return;
    }
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds, picked, done]);

  function choose(i: number) {
    if (picked !== null) return;
    setPicked(i);
    if (i === item.answer) {
      const gained = 10 + Math.max(0, seconds);
      setScore((s) => s + gained);
      setCorrect((c) => c + 1);
      setStreak((s) => {
        const n = s + 1;
        setBest((b) => Math.max(b, n));
        return n;
      });
    } else {
      setStreak(0);
    }
  }

  function next() {
    if (round + 1 >= order.length) {
      setDone(true);
      return;
    }
    setRound((r) => r + 1);
    setPicked(null);
    setSeconds(limit);
  }

  function restart() {
    setOrder(shuffle(pool.map((_, i) => i)));
    setRound(0);
    setPicked(null);
    setScore(0);
    setStreak(0);
    setBest(0);
    setSeconds(limit);
    setDone(false);
    setCorrect(0);
    startedAt.current = Date.now();
    reported.current = false;
  }

  if (done) {
    return (
      <Summary score={score} best={best} total={order.length} correct={correct} onRestart={restart} />
    );
  }

  return (
    <div>
      <ScoreBar round={round + 1} total={order.length} score={score} streak={streak} seconds={seconds} limit={limit} />

      <p className="mt-5 text-sm text-muted-foreground">
        {typeof prompt === "function" ? prompt(item) : prompt}
      </p>


      <pre className="mt-3 overflow-x-auto rounded-lg border border-border/60 bg-muted/40 p-4 font-mono text-sm leading-relaxed">
        {item.code}
      </pre>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {item.options.map((opt, i) => {
          const isAnswer = i === item.answer;
          const state =
            picked === null ? "idle" : isAnswer ? "right" : picked === i ? "wrong" : "muted";
          return (
            <button
              key={opt}
              onClick={() => choose(i)}
              disabled={picked !== null}
              className={cn(
                "flex items-center justify-between rounded-lg border px-4 py-3 text-left font-mono text-sm transition-colors",
                state === "idle" && "border-border/60 hover:border-primary hover:bg-primary/5",
                state === "right" && "border-primary bg-primary/10 text-foreground",
                state === "wrong" && "border-destructive bg-destructive/10 text-foreground",
                state === "muted" && "border-border/40 text-muted-foreground",
              )}
            >
              <span>{opt}</span>
              {state === "right" && <Check className="size-4 text-primary" />}
              {state === "wrong" && <X className="size-4 text-destructive" />}
            </button>
          );
        })}
      </div>

      {picked !== null && (
        <Explain
          correct={picked === item.answer}
          timedOut={picked === -1}
          why={item.why}
          onNext={next}
          last={round + 1 >= order.length}
        />
      )}
    </div>
  );
}

/* ---------------- Bug Hunt ---------------- */

function BugHunt({ onFinish }: { onFinish: OnFinish }) {
  const [order, setOrder] = useState(() => shuffle(bugItems.map((_, i) => i)));
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [streak, setStreak] = useState(0);
  const [done, setDone] = useState(false);
  const [correct, setCorrect] = useState(0);
  const startedAt = useRef(Date.now());
  const reported = useRef(false);

  const item = bugItems[order[round]!]!;

  useEffect(() => {
    if (!done || reported.current) return;
    reported.current = true;
    onFinish({
      score,
      rounds: order.length,
      correct,
      bestStreak: best,
      durationMs: Date.now() - startedAt.current,
    });
  }, [done, score, correct, best, order.length, onFinish]);

  function choose(i: number) {
    if (picked !== null) return;
    setPicked(i);
    if (i === item.buggyLine) {
      setScore((s) => s + 25);
      setCorrect((c) => c + 1);
      setStreak((s) => {
        const n = s + 1;
        setBest((b) => Math.max(b, n));
        return n;
      });
    } else setStreak(0);
  }

  function next() {
    if (round + 1 >= order.length) return setDone(true);
    setRound((r) => r + 1);
    setPicked(null);
  }

  function restart() {
    setOrder(shuffle(bugItems.map((_, i) => i)));
    setRound(0);
    setPicked(null);
    setScore(0);
    setStreak(0);
    setBest(0);
    setDone(false);
    setCorrect(0);
    startedAt.current = Date.now();
    reported.current = false;
  }

  if (done)
    return (
      <Summary score={score} best={best} total={order.length} correct={correct} onRestart={restart} />
    );

  return (
    <div>
      <ScoreBar round={round + 1} total={order.length} score={score} streak={streak} />

      <p className="mt-5 flex items-center gap-2 text-sm text-muted-foreground">
        <Bug className="size-4 text-accent" />
        Exactly one line is wrong in <span className="font-mono text-foreground">{item.title}</span>. Click it.
      </p>

      <div className="mt-3 overflow-hidden rounded-lg border border-border/60 bg-muted/40">
        {item.lines.map((line, i) => {
          const state =
            picked === null ? "idle" : i === item.buggyLine ? "right" : picked === i ? "wrong" : "muted";
          return (
            <button
              key={i}
              onClick={() => choose(i)}
              disabled={picked !== null}
              className={cn(
                "flex w-full items-start gap-3 px-4 py-2 text-left font-mono text-sm transition-colors",
                state === "idle" && "hover:bg-primary/10",
                state === "right" && "bg-primary/15",
                state === "wrong" && "bg-destructive/15",
              )}
            >
              <span className="w-5 shrink-0 select-none text-right text-muted-foreground">{i + 1}</span>
              <span className="whitespace-pre">{line}</span>
            </button>
          );
        })}
      </div>

      {picked !== null && (
        <Explain
          correct={picked === item.buggyLine}
          why={item.fix}
          onNext={next}
          last={round + 1 >= order.length}
        />
      )}
    </div>
  );
}

/* ---------------- Code Scramble ---------------- */

function Scramble({ onFinish }: { onFinish: OnFinish }) {
  const [round, setRound] = useState(0);
  const item = scrambleItems[round % scrambleItems.length]!;
  const [lines, setLines] = useState<string[]>(() => shuffle(item.lines));
  const [checked, setChecked] = useState(false);
  const [solved, setSolved] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const startedAt = useRef(Date.now());

  const correct = useMemo(
    () => lines.every((l, i) => l === item.lines[i]),
    [lines, item],
  );

  function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= lines.length) return;
    const next = [...lines];
    [next[i], next[j]] = [next[j]!, next[i]!];
    setLines(next);
    setChecked(false);
  }

  function load(r: number) {
    setRound(r);
    setLines(shuffle(scrambleItems[r % scrambleItems.length]!.lines));
    setChecked(false);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-sm font-bold">{item.title}</p>
          <p className="text-xs text-muted-foreground">
            {item.lang} · puzzle {(round % scrambleItems.length) + 1} of {scrambleItems.length}
          </p>
        </div>
        <span className="rounded-md border border-border/60 px-3 py-1 font-mono text-xs">
          Solved: {solved} / {attempts} attempts
        </span>
      </div>

      <p className="mt-4 text-sm text-muted-foreground">
        Use the arrows to put the lines back in working order.
      </p>

      <div className="mt-3 space-y-1">
        {lines.map((line, i) => (
          <div
            key={line}
            className={cn(
              "flex items-center gap-2 rounded-md border px-3 py-2",
              checked && !correct && line !== item.lines[i]
                ? "border-destructive/60 bg-destructive/10"
                : "border-border/60 bg-muted/40",
            )}
          >
            <span className="w-4 shrink-0 select-none text-right font-mono text-xs text-muted-foreground">
              {i + 1}
            </span>
            <code className="flex-1 whitespace-pre font-mono text-sm">{line}</code>
            <Button variant="ghost" size="icon-sm" onClick={() => move(i, -1)} aria-label="Move up">
              <ArrowUp className="size-4" />
            </Button>
            <Button variant="ghost" size="icon-sm" onClick={() => move(i, 1)} aria-label="Move down">
              <ArrowDown className="size-4" />
            </Button>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button
          variant="hero"
          onClick={() => {
            setChecked(true);
            setAttempts((a) => a + 1);
            if (correct) setSolved((s) => s + 1);
          }}
        >
          Check order
        </Button>
        <Button variant="outline" onClick={() => load(round + 1)}>
          Next puzzle
        </Button>
        <Button variant="ghost" onClick={() => load(round)}>
          <RotateCcw className="size-4" /> Reshuffle
        </Button>
        <Button
          variant="outline"
          disabled={attempts === 0}
          onClick={() => {
            onFinish({
              score: solved * 30,
              rounds: attempts,
              correct: solved,
              bestStreak: solved,
              durationMs: Date.now() - startedAt.current,
            });
            setSolved(0);
            setAttempts(0);
            startedAt.current = Date.now();
          }}
        >
          Finish session
        </Button>
        {checked && (
          <span
            className={cn(
              "font-mono text-sm",
              correct ? "text-primary" : "text-destructive",
            )}
          >
            {correct ? "Compiles in your head — nice." : "Not yet — the red lines are out of place."}
          </span>
        )}
      </div>
    </div>
  );
}

/* ---------------- Syntax Sprint ---------------- */

function SyntaxSprint({ onFinish }: { onFinish: OnFinish }) {
  const [order, setOrder] = useState(() => shuffle(sprintLines.map((_, i) => i)));
  const [round, setRound] = useState(0);
  const [typed, setTyped] = useState("");
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [results, setResults] = useState<{ ms: number; acc: number }[]>([]);
  const [done, setDone] = useState(false);
  const reported = useRef(false);

  const item = sprintLines[order[round]!]!;
  const target = item.line;
  const finished = typed === target;

  useEffect(() => {
    if (!finished || startedAt === null) return;
    const ms = Date.now() - startedAt;
    setResults((r) => [...r, { ms, acc: 100 }]);
  }, [finished, startedAt]);

  useEffect(() => {
    if (!done || reported.current) return;
    reported.current = true;
    const totalMs = results.reduce((a, r) => a + r.ms, 0);
    const chars = order
      .slice(0, results.length)
      .reduce((a, i) => a + sprintLines[i]!.line.length, 0);
    const wpm = totalMs ? Math.round(chars / 5 / (totalMs / 60000)) : 0;
    onFinish({
      score: wpm,
      rounds: order.length,
      correct: results.length,
      bestStreak: results.length,
      durationMs: totalMs,
    });
  }, [done, results, order, onFinish]);

  function next() {
    if (round + 1 >= order.length) return setDone(true);
    setRound((r) => r + 1);
    setTyped("");
    setStartedAt(null);
  }

  function restart() {
    setOrder(shuffle(sprintLines.map((_, i) => i)));
    setRound(0);
    setTyped("");
    setStartedAt(null);
    setResults([]);
    setDone(false);
    reported.current = false;
  }

  if (done) {
    const totalMs = results.reduce((a, r) => a + r.ms, 0);
    const chars = results.length ? order.slice(0, results.length).reduce((a, i) => a + sprintLines[i]!.line.length, 0) : 0;
    const wpm = totalMs ? Math.round((chars / 5 / (totalMs / 60000)) * 1) : 0;
    return (
      <div className="py-6 text-center">
        <Zap className="mx-auto size-10 text-accent" />
        <p className="mt-3 text-2xl font-bold">{wpm} WPM</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {results.length} lines typed in {(totalMs / 1000).toFixed(1)}s
        </p>
        <Button variant="hero" className="mt-5" onClick={restart}>
          <RotateCcw className="size-4" /> Sprint again
        </Button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
        <span className="rounded-md border border-border/60 px-3 py-1">
          Line {round + 1}/{order.length}
        </span>
        <span className="rounded-md border border-border/60 px-3 py-1">{item.lang}</span>
        {startedAt !== null && (
          <span className="rounded-md border border-border/60 px-3 py-1">
            {typed.length}/{target.length} chars
          </span>
        )}
      </div>

      <p className="mt-5 text-sm text-muted-foreground">
        Retype this line exactly — speed and precision, no autocomplete to save you.
      </p>

      <pre className="mt-3 overflow-x-auto rounded-lg border border-border/60 bg-muted/40 p-4 font-mono text-sm">
        {target.split("").map((ch, i) => {
          const t = typed[i];
          return (
            <span
              key={i}
              className={cn(
                t === undefined
                  ? ""
                  : t === ch
                    ? "text-primary"
                    : "bg-destructive/30 text-destructive",
              )}
            >
              {ch}
            </span>
          );
        })}
      </pre>

      <input
        value={typed}
        autoFocus
        spellCheck={false}
        onChange={(e) => {
          if (startedAt === null) setStartedAt(Date.now());
          setTyped(e.target.value);
        }}
        placeholder="Start typing…"
        className="mt-3 w-full rounded-lg border border-border/60 bg-background px-4 py-3 font-mono text-sm outline-none focus:border-primary"
      />

      {finished && (
        <div className="mt-4 rounded-lg border border-border/60 bg-muted/30 p-4">
          <p className="font-mono text-sm font-bold text-primary">Clean run</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {startedAt ? `${((Date.now() - startedAt) / 1000).toFixed(1)}s` : ""} — muscle memory for
            syntax means fewer wasted minutes in an interview.
          </p>
          <Button variant="hero" size="sm" className="mt-3" onClick={next}>
            {round + 1 >= order.length ? "See results" : "Next line"}
          </Button>
        </div>
      )}
    </div>
  );
}

/* ---------------- Binary Blitz ---------------- */

function BinaryBlitz({ onFinish }: { onFinish: OnFinish }) {
  const [item, setItem] = useState(() => makeBaseRound());
  const [value, setValue] = useState("");
  const [checked, setChecked] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [seconds, setSeconds] = useState(25);
  const [over, setOver] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const startedAt = useRef(Date.now());
  const reported = useRef(false);

  useEffect(() => {
    if (!over || reported.current) return;
    reported.current = true;
    onFinish({
      score,
      rounds: 10,
      correct,
      bestStreak: best,
      durationMs: Date.now() - startedAt.current,
    });
  }, [over, score, correct, best, onFinish]);

  useEffect(() => {
    if (over || checked !== null) return;
    if (seconds <= 0) {
      setChecked(false);
      return;
    }
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds, checked, over]);

  function submit() {
    if (checked !== null) return;
    const ok = value.trim().toLowerCase().replace(/^0[bx]/, "") === item.answer.toLowerCase();
    setChecked(ok);
    if (ok) {
      setScore((s) => s + 10 + seconds);
      setCorrect((c) => c + 1);
      setStreak((s) => {
        const n = s + 1;
        setBest((b) => Math.max(b, n));
        return n;
      });
    } else {
      setStreak(0);
    }
  }

  function next() {
    if (round >= 10) return setOver(true);
    setRound((r) => r + 1);
    setItem(makeBaseRound());
    setValue("");
    setChecked(null);
    setSeconds(25);
  }

  function restart() {
    setRound(1);
    setItem(makeBaseRound());
    setValue("");
    setChecked(null);
    setScore(0);
    setSeconds(25);
    setOver(false);
    setCorrect(0);
    setStreak(0);
    setBest(0);
    startedAt.current = Date.now();
    reported.current = false;
  }

  if (over)
    return <Summary score={score} best={best} total={10} correct={correct} onRestart={restart} />;

  return (
    <div>
      <ScoreBar round={round} total={10} score={score} streak={streak} seconds={seconds} limit={25} />

      <p className="mt-5 text-sm text-muted-foreground">
        Bases in your head — the skill behind bitmasks, hashing and low-level interviews.
      </p>

      <p className="mt-3 rounded-lg border border-border/60 bg-muted/40 p-4 font-mono text-lg">
        {item.prompt}
      </p>

      <div className="mt-3 flex gap-2">
        <input
          value={value}
          autoFocus
          spellCheck={false}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          disabled={checked !== null}
          placeholder="Your answer"
          className="flex-1 rounded-lg border border-border/60 bg-background px-4 py-3 font-mono text-sm outline-none focus:border-primary"
        />
        <Button variant="hero" onClick={submit} disabled={checked !== null || !value.trim()}>
          Check
        </Button>
      </div>

      {checked !== null && (
        <Explain
          correct={checked}
          timedOut={seconds <= 0 && !checked}
          why={`${item.why} Correct answer: ${item.answer}`}
          onNext={next}
          last={round >= 10}
        />
      )}
    </div>
  );
}

/* ---------------- Shared bits ---------------- */

function ScoreBar({
  round,
  total,
  score,
  streak,
  seconds,
  limit,
}: {
  round: number;
  total: number;
  score: number;
  streak: number;
  seconds?: number;
  limit?: number;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
      <span className="rounded-md border border-border/60 px-3 py-1">
        Round {round}/{total}
      </span>
      <span className="rounded-md border border-border/60 px-3 py-1">Score {score}</span>
      <span className="rounded-md border border-border/60 px-3 py-1">Streak {streak}</span>
      {typeof seconds === "number" && (
        <span
          className={cn(
            "ml-auto flex items-center gap-1 rounded-md border px-3 py-1",
            seconds <= 5 ? "border-destructive text-destructive" : "border-border/60",
          )}
        >
          <Timer className="size-3" />
          {Math.max(0, seconds)}s{limit ? ` / ${limit}s` : ""}
        </span>
      )}
    </div>
  );
}

function Explain({
  correct,
  timedOut,
  why,
  onNext,
  last,
}: {
  correct: boolean;
  timedOut?: boolean;
  why: string;
  onNext: () => void;
  last: boolean;
}) {
  return (
    <div className="mt-4 rounded-lg border border-border/60 bg-muted/30 p-4">
      <p className={cn("font-mono text-sm font-bold", correct ? "text-primary" : "text-destructive")}>
        {timedOut ? "Out of time" : correct ? "Correct" : "Not quite"}
      </p>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{why}</p>
      <Button variant="hero" size="sm" className="mt-3" onClick={onNext}>
        {last ? "See results" : "Next round"}
      </Button>
    </div>
  );
}

function Summary({
  score,
  best,
  total,
  correct,
  onRestart,
}: {
  score: number;
  best: number;
  total: number;
  correct?: number;
  onRestart: () => void;
}) {
  const won = typeof correct === "number" ? isWin(correct, total) : undefined;
  return (
    <div className="py-6 text-center">
      <Trophy className={cn("mx-auto size-10", won === false ? "text-destructive" : "text-accent")} />
      {won !== undefined && (
        <p
          className={cn(
            "mt-2 font-mono text-xs uppercase tracking-[0.2em]",
            won ? "text-primary" : "text-destructive",
          )}
        >
          {won ? "Victory" : "Defeat"}
        </p>
      )}
      <p className="mt-3 text-2xl font-bold">{score} points</p>
      <p className="mt-1 text-sm text-muted-foreground">
        {typeof correct === "number" ? `${correct}/${total} correct · ` : `${total} rounds played · `}
        best streak {best}
      </p>
      <Button variant="hero" className="mt-5" onClick={onRestart}>
        <RotateCcw className="size-4" /> Play again
      </Button>
    </div>
  );
}
