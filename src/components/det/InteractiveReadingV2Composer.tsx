"use client";

// Interactive Reading, 2026 shape (RR-419, DET-09). Six questions, one at a time, in the official order; one clock for all six (7 or
// 8 minutes). The server releases each question only after the previous one is recorded, so this component never holds a later
// question's text. Highlight the Answer: tap the first word and then the last word of your answer (works the same with a mouse and on
// a phone); tap again to start over.

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useStagedAttempt, formatClock } from "@/components/det/useStagedAttempt";

type Opt = { id: string; text: string };
type Piece = { kind: "text"; text: string } | { kind: "blank"; id: string; options: Opt[] };
export type IRV2View =
  | { v: 2; stage: "ready"; minutes: number; genre: string }
  | { v: 2; stage: "q"; step: "cts" | "ctp" | "hl1" | "hl2" | "idea" | "title"; number: number; msLeft: number; minutes: number; pieces?: Piece[]; firstHalf?: string; secondHalf?: string; fullText?: string; question?: string; options?: Opt[] }
  | { v: 2; stage: "done" };

const TITLES: Record<string, string> = {
  cts: "Complete the Sentences",
  ctp: "Complete the Passage",
  hl1: "Highlight the Answer",
  hl2: "Highlight the Answer",
  idea: "Identify the Idea",
  title: "Title the Passage",
};

function words(text: string) {
  const out: { start: number; end: number; word: string }[] = [];
  const re = /[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu;
  for (let m = re.exec(text); m; m = re.exec(text)) out.push({ start: m.index, end: m.index + m[0].length, word: m[0] });
  return out;
}

export function InteractiveReadingV2Composer({ attemptId, prompt, view: initialView }: { attemptId: string; prompt: string; view: IRV2View }) {
  const { view, busy, error, advance, finish } = useStagedAttempt<IRV2View>(attemptId, initialView);
  const [left, setLeft] = useState(view.stage === "q" ? view.msLeft : 0);
  const [cts, setCts] = useState<Record<string, string>>({});
  const [pick, setPick] = useState<string>("");
  const [mark, setMark] = useState<{ a: number | null; b: number | null }>({ a: null, b: null });
  const timedOut = useRef(false);
  const finished = useRef(false);

  const step = view.stage === "q" ? view.step : null;
  const num = view.stage === "q" ? view.number : 0;
  useEffect(() => {
    setPick("");
    setMark({ a: null, b: null });
  }, [step, num]);

  useEffect(() => {
    if (view.stage !== "q") return;
    const end = Date.now() + view.msLeft;
    const t = setInterval(() => {
      const ms = Math.max(0, end - Date.now());
      setLeft(ms);
      if (ms <= 0 && !timedOut.current) {
        timedOut.current = true;
        clearInterval(t);
        void advance({ kind: "timeout" });
      }
    }, 250);
    return () => clearInterval(t);
  }, [view, advance]);

  useEffect(() => {
    if (view.stage === "done" && !finished.current) {
      finished.current = true;
      void finish({});
    }
  }, [view, finish]);

  const textWords = useMemo(() => (view.stage === "q" && view.fullText ? words(view.fullText) : []), [view]);

  if (view.stage === "ready") {
    return (
      <div className="space-y-5">
        <p className="text-sm text-almi-text">{prompt}</p>
        <ol className="list-decimal space-y-1 pl-5 text-sm text-almi-text">
          <li>Complete the Sentences: choose the missing words in the first half.</li>
          <li>Complete the Passage: choose the sentence that joins the two halves.</li>
          <li>Highlight the Answer: mark the words that answer a question (twice).</li>
          <li>Identify the Idea: choose the main idea.</li>
          <li>Title the Passage: choose the best title.</li>
        </ol>
        <p className="text-sm text-almi-text">
          You have <span className="font-semibold">{view.minutes} minutes</span> for all six. The questions come one at a time and cannot be changed once sent.
        </p>
        {error && <p className="text-sm font-medium text-almi-coral-deep">{error}</p>}
        <button type="button" disabled={busy} onClick={() => void advance({ kind: "start" })} className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-almi-coral px-7 py-3 text-base font-semibold text-almi-ink hover:bg-almi-coral-deep disabled:opacity-60">
          Start the passage
        </button>
      </div>
    );
  }
  if (view.stage === "done") return <p className="text-sm text-almi-text">{error ?? "Checking your answers…"}</p>;

  const lo = mark.a !== null && mark.b !== null ? Math.min(mark.a, mark.b) : mark.a;
  const hi = mark.a !== null && mark.b !== null ? Math.max(mark.a, mark.b) : mark.a;
  const tapWord = (i: number) => setMark((m) => (m.a === null || m.b !== null ? { a: i, b: null } : { a: m.a, b: i }));
  const ready =
    view.step === "cts" ? (view.pieces ?? []).every((p) => p.kind === "text" || cts[p.id]) :
    view.step === "hl1" || view.step === "hl2" ? mark.a !== null :
    Boolean(pick);

  const send = () => {
    if (view.step === "cts") return void advance({ kind: "cts", chosen: cts });
    if (view.step === "ctp") return void advance({ kind: "ctp", chosen: pick });
    if (view.step === "idea" || view.step === "title") return void advance({ kind: "pick", which: view.step, chosen: pick });
    const a = textWords[lo ?? 0], b = textWords[hi ?? lo ?? 0];
    return void advance({ kind: "hl", index: view.step === "hl1" ? 0 : 1, start: a.start, end: b.end });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between text-xs font-semibold text-almi-text-muted">
        <span className="uppercase tracking-wider text-almi-accent-deep">
          Question {view.number} of 6 · {TITLES[view.step]}
        </span>
        <span aria-live="polite">{formatClock(Math.ceil(left / 1000))} left</span>
      </div>

      {view.step === "cts" && (
        <div className="rounded-2xl border border-almi-bg-peach bg-almi-paper p-4 text-base leading-8 text-almi-ink">
          {(view.pieces ?? []).map((p, i) =>
            p.kind === "text" ? (
              <span key={i}>{p.text}</span>
            ) : (
              <select
                key={p.id}
                aria-label={`Blank ${p.id}`}
                value={cts[p.id] ?? ""}
                onChange={(e) => setCts((c) => ({ ...c, [p.id]: e.target.value }))}
                className="mx-1 rounded-lg border border-almi-accent/60 bg-white px-2 py-1 text-base"
              >
                <option value="">choose…</option>
                {p.options.map((o) => (
                  <option key={o.id} value={o.id}>{o.text}</option>
                ))}
              </select>
            ),
          )}
        </div>
      )}

      {view.step === "ctp" && (
        <div className="space-y-3 rounded-2xl border border-almi-bg-peach bg-almi-paper p-4 text-base leading-7 text-almi-ink">
          <p>{view.firstHalf}</p>
          <p className="rounded-lg border border-dashed border-almi-accent/70 bg-almi-accent/10 px-3 py-2 text-sm">
            {pick ? view.options?.find((o) => o.id === pick)?.text : "[ the missing sentence ]"}
          </p>
          <p>{view.secondHalf}</p>
        </div>
      )}

      {(view.step === "hl1" || view.step === "hl2") && (
        <>
          <p className="text-sm font-semibold text-almi-ink">{view.question}</p>
          <p className="text-xs text-almi-text-muted">Tap the first word of your answer, then the last word. Tap again to start over.</p>
          <div className="rounded-2xl border border-almi-bg-peach bg-almi-paper p-4 text-base leading-8 text-almi-ink">
            {(() => {
              const t = view.fullText ?? "";
              const out: ReactNode[] = [];
              let pos = 0;
              textWords.forEach((w, i) => {
                if (w.start > pos) out.push(<span key={`g${i}`}>{t.slice(pos, w.start)}</span>);
                const on = lo !== null && hi !== null && i >= lo && i <= hi;
                // punctuation right after a word stays on the same line as the word
                const next = textWords[i + 1]?.start ?? t.length;
                const tail = /^[^\s]*/.exec(t.slice(w.end, next))?.[0] ?? "";
                out.push(
                  <span key={i} className="whitespace-nowrap">
                    <button type="button" onClick={() => tapWord(i)} className={`rounded-sm ${on ? "bg-almi-accent/40 text-almi-ink" : "hover:bg-almi-accent/15"}`}>
                      {w.word}
                    </button>
                    {tail}
                  </span>,
                );
                pos = w.end + tail.length;
              });
              if (pos < t.length) out.push(<span key="end">{t.slice(pos)}</span>);
              return out;
            })()}
          </div>
        </>
      )}

      {(view.step === "idea" || view.step === "title") && (
        <div className="max-h-64 overflow-y-auto rounded-2xl border border-almi-bg-peach bg-almi-paper p-4 text-sm leading-7 text-almi-text">{view.fullText}</div>
      )}

      {(view.step === "ctp" || view.step === "idea" || view.step === "title") && (
        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold text-almi-ink">
            {view.step === "ctp" ? "Choose the sentence that fits between the two parts." : view.step === "idea" ? "What is the passage mainly about?" : "Choose the best title for the passage."}
          </legend>
          {(view.options ?? []).map((o) => (
            <label key={o.id} className={`flex cursor-pointer gap-3 rounded-xl border px-3 py-2 text-sm ${pick === o.id ? "border-almi-accent bg-almi-accent/10" : "border-almi-bg-peach bg-almi-paper"}`}>
              <input type="radio" name="ir-pick" value={o.id} checked={pick === o.id} onChange={() => setPick(o.id)} />
              <span>{o.text}</span>
            </label>
          ))}
        </fieldset>
      )}

      {error && <p className="text-sm font-medium text-almi-coral-deep">{error}</p>}
      <button type="button" disabled={busy || !ready} onClick={send} className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-almi-coral px-6 py-3 text-sm font-semibold text-almi-ink hover:bg-almi-coral-deep disabled:opacity-60">
        {view.number === 6 ? "Finish" : "Continue →"}
      </button>
    </div>
  );
}
