"use client";

// Read and Select (RR-419, DET-02): one word at a time, Yes or No, 5 seconds each. The server releases each word, marks each answer
// with its own clock, and picks the next word's band from the answer, so this component only ever holds the CURRENT word's text.
// When the 5 seconds run out with no answer, it sends "none" (the server would count a late answer as none anyway).

import { useCallback, useEffect, useRef, useState } from "react";
import { useStagedAttempt } from "@/components/det/useStagedAttempt";

export type RasView =
  | { stage: "ready"; total: null; seconds: number }
  | { stage: "word"; index: number; total: number; text: string; seconds: number; msLeft: number }
  | { stage: "done"; total: number; answered: number };

export function ReadAndSelectComposer({ attemptId, prompt, view: initialView }: { attemptId: string; prompt: string; view: RasView }) {
  const { view, busy, error, advance, finish } = useStagedAttempt<RasView>(attemptId, initialView);
  const [left, setLeft] = useState(view.stage === "word" ? view.msLeft : 0);
  const sent = useRef<number>(-1);

  const answer = useCallback(
    (said: "yes" | "no" | "none") => {
      if (view.stage !== "word" || sent.current === view.index) return;
      sent.current = view.index;
      void advance({ kind: "word", index: view.index, said });
    },
    [advance, view],
  );

  // the 5-second clock for the word on screen
  useEffect(() => {
    if (view.stage !== "word") return;
    const end = Date.now() + view.msLeft;
    setLeft(view.msLeft);
    const t = setInterval(() => {
      const ms = Math.max(0, end - Date.now());
      setLeft(ms);
      if (ms <= 0) {
        clearInterval(t);
        answer("none");
      }
    }, 100);
    return () => clearInterval(t);
  }, [view, answer]);

  // keyboard: Y / N
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "y" || e.key === "Y") answer("yes");
      if (e.key === "n" || e.key === "N") answer("no");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [answer]);

  // the run is over: score it once
  const finished = useRef(false);
  useEffect(() => {
    if (view.stage === "done" && !finished.current) {
      finished.current = true;
      void finish({});
    }
  }, [view, finish]);

  if (view.stage === "ready") {
    return (
      <div className="space-y-5">
        <p className="text-sm text-almi-text">{prompt}</p>
        <ul className="space-y-1 text-sm text-almi-text">
          <li>· 15–18 words, one at a time.</li>
          <li>· {view.seconds} seconds per word; no answer counts as wrong.</li>
          <li>· The next word gets harder after a right answer and easier after a wrong one.</li>
          <li>· Keyboard: Y for Yes, N for No.</li>
        </ul>
        {error && <p className="text-sm font-medium text-almi-coral-deep">{error}</p>}
        <button
          type="button"
          disabled={busy}
          onClick={() => void advance({ kind: "start" })}
          className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-almi-coral px-7 py-3 text-base font-semibold text-almi-ink hover:bg-almi-coral-deep disabled:opacity-60"
        >
          Start
        </button>
      </div>
    );
  }

  if (view.stage === "done") {
    return <p className="text-sm text-almi-text">{error ?? "Checking your answers…"}</p>;
  }

  const pct = Math.round((left / (view.seconds * 1000)) * 100);
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between text-xs font-semibold text-almi-text-muted">
        <span>
          Word {view.index + 1} of {view.total}
        </span>
        <span aria-live="polite">{Math.ceil(left / 1000)} s</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-almi-bg-peach" aria-hidden>
        <div className="h-full rounded-full bg-almi-accent transition-[width] duration-100" style={{ width: `${pct}%` }} />
      </div>
      <p className="py-8 text-center text-4xl font-semibold tracking-wide text-almi-ink" data-testid="ras-word">
        {view.text}
      </p>
      <p className="text-center text-sm text-almi-text">Is this a real English word?</p>
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={busy || sent.current === view.index}
          onClick={() => answer("yes")}
          className="min-h-[56px] rounded-2xl border border-almi-teal/50 bg-almi-teal/10 text-lg font-semibold text-almi-ink hover:bg-almi-teal/20 disabled:opacity-60"
        >
          Yes
        </button>
        <button
          type="button"
          disabled={busy || sent.current === view.index}
          onClick={() => answer("no")}
          className="min-h-[56px] rounded-2xl border border-almi-coral/50 bg-almi-coral/10 text-lg font-semibold text-almi-ink hover:bg-almi-coral/20 disabled:opacity-60"
        >
          No
        </button>
      </div>
      {error && <p className="text-sm font-medium text-almi-coral-deep">{error}</p>}
    </div>
  );
}
