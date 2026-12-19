// INTERACTIVE READING · the official 2026 shape (RR-419, DET-09).
//
// One passage, six questions, ONE AT A TIME and always in this order:
//   1 Complete the Sentences   the FIRST HALF, 3-10 blanks, a choice of words for each       (each blank right or wrong)
//   2 Complete the Passage     the first half again, the second half, the missing middle sentence to choose   (right or wrong)
//   3 Highlight the Answer     the FULL text; the learner marks the words that answer a question  (exact = full credit, overlap = part)
//   4 Highlight the Answer     a second question on the same text
//   5 Identify the Idea        the full text; choose the main idea                          (right or wrong)
//   6 Title the Passage        the full text; choose the best title                         (right or wrong)
// One clock for all six: 7 or 8 minutes (payload.minutes).
//
// WHY STAGED, AND WHY THE ORDER IS ENFORCED BY THE SERVER. Question 2 shows the second half and questions 3-6 show the whole text,
// which contains every answer to question 1. So question 1 must be answered and LOCKED before any later text exists on the wire. Each
// step goes through /api/det/staged/advance; the server records it and only then releases the next view. After question 1 the first
// half is shown with the right words in place (the guide: it is the same text again).
//
// HIGHLIGHT SCORING (the guide: "the most credit when exactly right; if it's close, you still get some credit"): the learner's marked
// words are compared with the answer's words as positions in the text. Exactly the answer = full credit; otherwise the overlap score
// 2·shared / (marked + answer), so marking far too much or far too little earns little.
//
// SERVER-ONLY: every correctId, the highlight answers and their offsets. Legacy (pre-RR-419) sets keep their old single-submit shape and
// are not staged: this driver refuses them, and client-payload.ts projects them as before.

import { z } from "zod";
import type { StageAdvance, StageContext, StageDriver, StageProgress } from "@/lib/det/staged";
import { readStageProgress } from "@/lib/det/staged";

const opt = z.object({ id: z.string().min(1), text: z.string().min(1) });
const choice = z.object({ options: z.array(opt).min(3), correctId: z.string().min(1) });
export const irV2PayloadSchema = z.object({
  version: z.literal(2),
  genre: z.enum(["narrative", "expository"]),
  firstHalf: z.string().min(1),
  blanks: z.array(z.object({ id: z.string().min(1) }).merge(choice)).min(3).max(10),
  passageQuestion: choice,
  secondHalf: z.string().min(1),
  fullText: z.string().min(1),
  highlights: z.array(z.object({ id: z.string(), question: z.string().min(1), answer: z.string().min(1), start: z.number().int().nonnegative(), end: z.number().int().positive() })).length(2),
  idea: choice,
  titleQuestion: choice,
  minutes: z.union([z.literal(7), z.literal(8)]),
  /** RR-476 · one line per question on why the key is right. SERVER-ONLY until the attempt is marked. */
  reasons: z.object({ blanks: z.string(), passage: z.string(), idea: z.string(), title: z.string() }).partial().optional(),
});
export type IRv2 = z.infer<typeof irV2PayloadSchema>;
export const isIRv2 = (p: unknown): boolean => (p as { version?: unknown } | null)?.version === 2;

export const IR_GRACE_MS = 5000;
export const IR_STEPS = ["cts", "ctp", "hl1", "hl2", "idea", "title"] as const;
export const IR_PROGRESS_START: StageProgress = { stage: "ready", turn: -1 };

const runSchema = z.object({
  kind: z.literal("ir"),
  startedAt: z.number(),
  cts: z.record(z.string(), z.string()).optional(),
  ctp: z.string().optional(),
  hl: z.array(z.object({ start: z.number().int(), end: z.number().int() }).nullable()).default([]),
  idea: z.string().optional(),
  title: z.string().optional(),
  timedOut: z.boolean().optional(),
});
export type IRRun = z.infer<typeof runSchema>;
export const readIRRun = (stored: unknown): IRRun | null => {
  const r = runSchema.safeParse((stored as { run?: unknown } | null)?.run);
  return r.success ? r.data : null;
};

export const irStepSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("start") }),
  z.object({ kind: z.literal("cts"), chosen: z.record(z.string(), z.string()) }),
  z.object({ kind: z.literal("ctp"), chosen: z.string() }),
  z.object({ kind: z.literal("hl"), index: z.number().int().min(0).max(1), start: z.number().int().nonnegative(), end: z.number().int().positive() }),
  z.object({ kind: z.literal("pick"), which: z.enum(["idea", "title"]), chosen: z.string() }),
  z.object({ kind: z.literal("timeout") }),
]);
export type IRStep = z.infer<typeof irStepSchema>;

/** The first half with the RIGHT word in every blank (shown from question 2 on). */
export const filledFirstHalf = (p: IRv2) =>
  p.blanks.reduce((t, b, i) => t.replace(`{${i + 1}}`, b.options.find((o) => o.id === b.correctId)?.text ?? ""), p.firstHalf);

/** The first half split into text and blank pieces, for the question-1 view. */
export function firstHalfPieces(p: IRv2): ({ kind: "text"; text: string } | { kind: "blank"; id: string; options: { id: string; text: string }[] })[] {
  const out: ({ kind: "text"; text: string } | { kind: "blank"; id: string; options: { id: string; text: string }[] })[] = [];
  const re = /\{(\d+)\}/g;
  let last = 0;
  for (let m = re.exec(p.firstHalf); m; m = re.exec(p.firstHalf)) {
    if (m.index > last) out.push({ kind: "text", text: p.firstHalf.slice(last, m.index) });
    const b = p.blanks[Number(m[1]) - 1];
    if (b) out.push({ kind: "blank", id: b.id, options: b.options.map((o) => ({ id: o.id, text: o.text })) });
    last = m.index + m[0].length;
  }
  if (last < p.firstHalf.length) out.push({ kind: "text", text: p.firstHalf.slice(last) });
  return out;
}

/** The missing middle sentence: in the full text, between the filled first half and the second half. */
export const missingSentence = (p: IRv2) => p.passageQuestion.options.find((o) => o.id === p.passageQuestion.correctId)?.text ?? "";

/** Word tokens of a text with their character positions (letters, digits, apostrophes and hyphens inside a word). */
export function wordSpans(text: string): { start: number; end: number; word: string }[] {
  const out: { start: number; end: number; word: string }[] = [];
  const re = /[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu;
  for (let m = re.exec(text); m; m = re.exec(text)) out.push({ start: m.index, end: m.index + m[0].length, word: m[0] });
  return out;
}

/** Highlight credit, 0..1: exact = 1; otherwise 2·shared/(marked+answer) over the words' positions. */
export function highlightCredit(text: string, answer: { start: number; end: number }, marked: { start: number; end: number } | null): number {
  if (!marked || marked.end <= marked.start) return 0;
  const words = wordSpans(text);
  const inside = (r: { start: number; end: number }) => new Set(words.filter((w) => w.start >= r.start && w.end <= r.end).map((w) => w.start));
  const a = inside(answer), m = inside(marked);
  if (!a.size || !m.size) return 0;
  let shared = 0;
  for (const s of m) if (a.has(s)) shared++;
  if (shared === a.size && m.size === a.size) return 1;
  return (2 * shared) / (a.size + m.size);
}

export type IRView =
  | { v: 2; stage: "ready"; minutes: number; genre: string }
  | {
      v: 2;
      stage: "q";
      step: (typeof IR_STEPS)[number];
      number: number;
      msLeft: number;
      minutes: number;
      /** question 1 */
      pieces?: ReturnType<typeof firstHalfPieces>;
      /** question 2 */
      firstHalf?: string;
      secondHalf?: string;
      /** questions 3-6: the whole text */
      fullText?: string;
      question?: string;
      options?: { id: string; text: string }[];
    }
  | { v: 2; stage: "done" };

export function projectIRView(raw: unknown, stored: unknown, now = Date.now()): IRView {
  const p = irV2PayloadSchema.parse(raw);
  const progress = readStageProgress(stored, IR_PROGRESS_START);
  const run = readIRRun(stored);
  if (!run || progress.stage === "ready") return { v: 2, stage: "ready", minutes: p.minutes, genre: p.genre };
  if (progress.stage === "done") return { v: 2, stage: "done" };
  const msLeft = Math.max(0, run.startedAt + p.minutes * 60_000 - now);
  const step = IR_STEPS[progress.turn];
  const base = { v: 2 as const, stage: "q" as const, step, number: progress.turn + 1, msLeft, minutes: p.minutes };
  const strip = (o: { id: string; text: string }[]) => o.map((x) => ({ id: x.id, text: x.text }));
  switch (step) {
    case "cts":
      return { ...base, pieces: firstHalfPieces(p) };
    case "ctp":
      return { ...base, firstHalf: filledFirstHalf(p), secondHalf: p.secondHalf, options: strip(p.passageQuestion.options) };
    case "hl1":
    case "hl2":
      return { ...base, fullText: p.fullText, question: p.highlights[step === "hl1" ? 0 : 1].question };
    case "idea":
      return { ...base, fullText: p.fullText, options: strip(p.idea.options) };
    case "title":
      return { ...base, fullText: p.fullText, options: strip(p.titleQuestion.options) };
  }
}

export function advanceIR(raw: unknown, stored: unknown, step: IRStep, ctx: StageContext): StageAdvance {
  const p = irV2PayloadSchema.parse(raw);
  const now = ctx.now ?? Date.now();
  const progress = readStageProgress(stored, IR_PROGRESS_START);
  const run = readIRRun(stored);
  if (step.kind === "start") {
    if (run) return { ok: false, error: "This passage has already started." };
    return { ok: true, progress: { stage: "q", turn: 0 }, patch: { run: { kind: "ir", startedAt: now, hl: [] } satisfies IRRun } };
  }
  if (!run || progress.stage !== "q") return { ok: false, error: progress.stage === "done" ? "All six questions are answered." : "Start the passage first." };
  const late = now > run.startedAt + p.minutes * 60_000 + IR_GRACE_MS;
  if (step.kind === "timeout" || late) {
    if (step.kind === "timeout" && now < run.startedAt + p.minutes * 60_000 - IR_GRACE_MS) return { ok: false, error: "Time is not up yet." };
    return { ok: true, progress: { stage: "done", turn: IR_STEPS.length }, patch: { run: { ...run, timedOut: true } } };
  }
  const want = IR_STEPS[progress.turn];
  const kindOf = (s: IRStep) => (s.kind === "hl" ? (s.index === 0 ? "hl1" : "hl2") : s.kind === "pick" ? s.which : s.kind);
  if (kindOf(step) !== want) return { ok: false, error: `Question ${progress.turn + 1} is the current question.` };
  const next: IRRun = { ...run, hl: [...run.hl] };
  if (step.kind === "cts") next.cts = Object.fromEntries(p.blanks.map((b) => [b.id, step.chosen[b.id] ?? ""]));
  if (step.kind === "ctp") next.ctp = step.chosen;
  if (step.kind === "hl") next.hl[step.index] = { start: step.start, end: Math.min(step.end, p.fullText.length) };
  if (step.kind === "pick") next[step.which] = step.chosen;
  const turn = progress.turn + 1;
  return { ok: true, progress: turn >= IR_STEPS.length ? { stage: "done", turn } : { stage: "q", turn }, patch: { run: next } };
}

export type IRv2Detail = {
  v2: true;
  genre: string;
  blanks: { id: string; chosen: string; correct: string; ok: boolean }[];
  questions: { kind: string; label: string; chosen: string; correct: string; credit: number }[];
};

/** 10 points per scored part (each blank, and each of questions 2-6), so a part-credit highlight stays a whole number of points. */
export function scoreIRv2(raw: unknown, stored: unknown): { pointsEarned: number; pointsMax: number; fraction: number; detail: IRv2Detail } {
  const p = irV2PayloadSchema.parse(raw);
  const run = readIRRun(stored) ?? { kind: "ir" as const, startedAt: 0, hl: [] };
  const txt = (o: { options: { id: string; text: string }[] }, id: string | undefined) => o.options.find((x) => x.id === id)?.text ?? "";
  const blanks = p.blanks.map((b) => {
    const chosen = run.cts?.[b.id] ?? "";
    return { id: b.id, chosen: txt(b, chosen), correct: txt(b, b.correctId), ok: chosen === b.correctId };
  });
  const pick = (label: string, kind: string, c: z.infer<typeof choice>, chosen: string | undefined) => ({ kind, label, chosen: txt(c, chosen), correct: txt(c, c.correctId), credit: chosen === c.correctId ? 1 : 0 });
  const hl = p.highlights.map((h, i) => {
    const m = run.hl[i] ?? null;
    return { kind: "HIGHLIGHT_THE_ANSWER", label: h.question, chosen: m ? p.fullText.slice(m.start, m.end) : "", correct: h.answer, credit: highlightCredit(p.fullText, h, m) };
  });
  const questions = [
    pick("Complete the Passage", "COMPLETE_THE_PASSAGE", p.passageQuestion, run.ctp),
    ...hl,
    pick("Identify the Idea", "IDENTIFY_THE_IDEA", p.idea, run.idea),
    pick("Title the Passage", "TITLE_THE_PASSAGE", p.titleQuestion, run.title),
  ];
  const pointsEarned = Math.round(blanks.filter((b) => b.ok).length * 10 + questions.reduce((n, q) => n + q.credit * 10, 0));
  const pointsMax = (blanks.length + questions.length) * 10;
  return { pointsEarned, pointsMax, fraction: pointsMax ? pointsEarned / pointsMax : 0, detail: { v2: true, genre: p.genre, blanks, questions } };
}

export const IR_STAGE_DRIVER: StageDriver = {
  stepSchema: irStepSchema,
  start: IR_PROGRESS_START,
  advance: (payload, stored, step, ctx) => {
    if (!isIRv2(payload)) return { ok: false, error: "This reading set is answered in one go." };
    return advanceIR(payload, stored, step as IRStep, ctx ?? {});
  },
  project: (payload, ctx) => projectIRView(payload, ctx.stored, ctx.now),
};
