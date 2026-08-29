import { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ChevronLeft, ChevronRight, Loader2, Pause, Play, StepForward } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { simulateRun, type Simulation } from "@/lib/ai.functions";
import { cn } from "@/lib/utils";

type Props = {
  title: string;
  statement: string;
  language: string;
  code: string;
  sampleInput: string;
};

export function RunSimulator({ title, statement, language, code, sampleInput }: Props) {
  const run = useServerFn(simulateRun);
  const [input, setInput] = useState(sampleInput);
  const [sim, setSim] = useState<Simulation | null>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const simulate = useMutation({
    mutationFn: () => run({ data: { title, statement, language, code, input } }),
    onSuccess: (s) => {
      setSim(s);
      setIndex(0);
      setPlaying(s.steps.length > 1);
      if (!s.steps.length) toast.error("Could not trace this program");
    },
    onError: (e: Error) => toast.error(e.message || "Simulation failed"),
  });

  useEffect(() => {
    if (!playing || !sim?.steps.length) return;
    timer.current = setInterval(() => {
      setIndex((i) => {
        if (i >= sim.steps.length - 1) {
          setPlaying(false);
          return i;
        }
        return i + 1;
      });
    }, 900);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [playing, sim]);

  const steps = sim?.steps ?? [];
  const step = steps[index];
  const printed = steps
    .slice(0, index + 1)
    .map((s) => s.output)
    .filter(Boolean)
    .join("\n");

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">Runtime simulation</h2>
          <p className="text-xs text-muted-foreground">
            Watch your program execute line by line with live variable state.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="input"
            className="h-9 max-w-48 font-mono text-xs"
          />
          <Button
            variant="accent"
            size="sm"
            disabled={simulate.isPending || !code.trim()}
            onClick={() => simulate.mutate()}
          >
            {simulate.isPending ? (
              <Loader2 className="animate-spin" />
            ) : (
              <StepForward className="size-4" />
            )}
            Simulate
          </Button>
        </div>
      </div>

      {simulate.isPending && (
        <p className="mt-4 font-mono text-sm text-muted-foreground">
          parsing → building trace → stepping through execution…
        </p>
      )}

      {sim && steps.length > 0 && step && (
        <div className="mt-5 space-y-4">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => {
                setPlaying(false);
                setIndex((i) => Math.max(0, i - 1));
              }}
            >
              <ChevronLeft className="size-4" />
            </Button>
            <Button variant="ghost" size="icon-sm" onClick={() => setPlaying((p) => !p)}>
              {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => {
                setPlaying(false);
                setIndex((i) => Math.min(steps.length - 1, i + 1));
              }}
            >
              <ChevronRight className="size-4" />
            </Button>
            <div className="ml-2 h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full bg-primary transition-all"
                style={{ width: `${((index + 1) / steps.length) * 100}%` }}
              />
            </div>
            <span className="font-mono text-xs text-muted-foreground">
              {index + 1}/{steps.length}
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-border bg-background/60 p-3">
              <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                Executing
              </p>
              <p className="mt-2 font-mono text-sm text-primary">
                <span className="text-muted-foreground">L{step.line}</span> {step.lineCode}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">{step.action}</p>
              {step.callStack?.length > 0 && (
                <p className="mt-3 font-mono text-xs text-muted-foreground">
                  stack: {step.callStack.join(" → ")}
                </p>
              )}
            </div>

            <div className="rounded-lg border border-border bg-background/60 p-3">
              <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                Variables
              </p>
              <div className="mt-2 space-y-1">
                {step.variables?.length ? (
                  step.variables.map((v) => (
                    <div key={v.name} className="flex justify-between gap-3 font-mono text-xs">
                      <span className="text-accent">{v.name}</span>
                      <span className="truncate text-foreground">{v.value}</span>
                    </div>
                  ))
                ) : (
                  <p className="font-mono text-xs text-muted-foreground">—</p>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-background/60 p-3">
            <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Output so far
            </p>
            <pre className="mt-2 whitespace-pre-wrap font-mono text-xs text-foreground">
              {printed || "—"}
            </pre>
          </div>

          <div className="flex flex-wrap gap-2">
            {steps.map((s, i) => (
              <button
                key={s.step ?? i}
                onClick={() => {
                  setPlaying(false);
                  setIndex(i);
                }}
                className={cn(
                  "size-6 rounded font-mono text-[10px] transition-colors",
                  i === index
                    ? "bg-primary text-primary-foreground"
                    : i < index
                      ? "bg-muted text-muted-foreground"
                      : "border border-border text-muted-foreground",
                )}
              >
                {i + 1}
              </button>
            ))}
          </div>

          {index === steps.length - 1 && (
            <div className="rounded-lg border border-primary/40 bg-primary/5 p-3 text-sm">
              <p>
                <span className="font-semibold">Final output:</span>{" "}
                <span className="font-mono">{sim.finalOutput || "—"}</span>
              </p>
              <p className="mt-1 font-mono text-xs text-muted-foreground">
                complexity {sim.complexity}
              </p>
              {sim.notes?.length > 0 && (
                <ul className="mt-2 space-y-1 text-muted-foreground">
                  {sim.notes.map((n, i) => (
                    <li key={i}>• {n}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
