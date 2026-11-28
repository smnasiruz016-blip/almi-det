// READ AND SELECT · the official 2026 shape (RR-419, DET-02).
//
// One word at a time. Yes if it is a real English word, No if it is not. 5 seconds per word; no answer (or a late one) is wrong. A run
// shows 15-18 words and ADAPTS BY BAND: it starts in band B, a right answer moves the next word up a band (A → B → C) and a wrong one
// moves it down. That is a simple, stated staircase, not Duolingo's adaptive engine.
//
// WHERE THE WORDS COME FROM. The 144 live words (18 items × 8, bands A/B/C from the item difficulty) form ONE pool. The pool, with its
// `real` key, is loaded on the server (src/lib/det/projection-context.ts) and never reaches the browser: the view carries only the
// current word's text.
//
// WHY STAGED. The next word depends on the last answer, and the 5-second limit has to be the server's clock, not the browser's. So each
// answer goes through /api/det/staged/advance: the server marks it (with the key and its own clock), picks the next word and stamps the
// time it was released. A browser cannot see a word before it is released, answer one twice, or stop the clock.
//
// Import-light: no Prisma, no AI.

import { z } from "zod";
import type { StageAdvance, StageContext, StageDriver, StageProgress } from "@/lib/det/staged";
import { readStageProgress } from "@/lib/det/staged";
import { hash32 } from "@/lib/rr419/hash";

export const RAS_SECONDS = 5;
/** Network allowance on top of the 5 seconds before a late answer counts as no answer. */
export const RAS_GRACE_MS = 1500;
export const RAS_MIN_WORDS = 15;
export const RAS_MAX_WORDS = 18;
export const BANDS = ["A", "B", "C"] as const;
export type Band = (typeof BANDS)[number];
/** Points for a right answer by band: harder words are worth more, so the range reflects where the run took the learner. */
export const BAND_POINTS: Record<Band, number> = { A: 1, B: 2, C: 3 };

export type PoolWord = { key: string; text: string; real: boolean; band: Band };

export const difficultyBand = (d: string): Band => (d === "FOUNDATION" ? "A" : d === "STRETCH" ? "C" : "B");

/** The pool from the active Read and Select items (server only). Stable order: by item id, then word id. */
export function poolFromItems(items: { id: string; difficulty: string; payload: unknown }[]): PoolWord[] {
  const out: PoolWord[] = [];
  for (const it of [...items].sort((a, b) => a.id.localeCompare(b.id))) {
    const words = ((it.payload as { words?: { id: string; text: string; real: boolean }[] })?.words ?? []).slice().sort((a, b) => a.id.localeCompare(b.id));
    for (const w of words) out.push({ key: `${it.id}:${w.id}`, text: w.text, real: Boolean(w.real), band: difficultyBand(it.difficulty) });
  }
  return out;
}

const shownSchema = z.object({ key: z.string(), text: z.string(), band: z.enum(BANDS), at: z.number() });
const answerSchema = z.object({ said: z.enum(["yes", "no", "none"]), ok: z.boolean(), late: z.boolean(), real: z.boolean() });
export const rasRunSchema = z.object({
  kind: z.literal("ras"),
  length: z.number().int().min(RAS_MIN_WORDS).max(RAS_MAX_WORDS),
  seed: z.number().int(),
  shown: z.array(shownSchema),
  answers: z.array(answerSchema),
});
export type RasRun = z.infer<typeof rasRunSchema>;

export const RAS_PROGRESS_START: StageProgress = { stage: "ready", turn: -1 };

export const rasStepSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("start") }),
  z.object({ kind: z.literal("word"), index: z.number().int().nonnegative(), said: z.enum(["yes", "no", "none"]) }),
]);
export type RasStep = z.infer<typeof rasStepSchema>;

export function readRasRun(stored: unknown): RasRun | null {
  const p = rasRunSchema.safeParse((stored as { run?: unknown } | null)?.run);
  return p.success ? p.data : null;
}

/** The next word: band from the last answer, real/fake kept balanced, never a word already shown. Deterministic for a given seed. */
export function pickNext(pool: PoolWord[], run: Pick<RasRun, "shown" | "answers" | "seed">): PoolWord | null {
  const last = run.answers[run.answers.length - 1];
  const lastBand = run.shown[run.shown.length - 1]?.band;
  let bi = lastBand ? BANDS.indexOf(lastBand) : 1;
  if (last) bi = last.ok ? Math.min(2, bi + 1) : Math.max(0, bi - 1);
  const used = new Set(run.shown.map((s) => s.key));
  const reals = run.answers.filter((a) => a.real).length + 0;
  const fakes = run.answers.length - reals;
  const wantReal = reals === fakes ? (hash32(`${run.seed}|${run.shown.length}|rf`) & 1) === 1 : reals < fakes;
  // the band asked for, then the nearest band, so a thin band never ends a run early
  const order = [bi, bi - 1, bi + 1, bi - 2, bi + 2].filter((x) => x >= 0 && x < 3);
  for (const b of order) {
    for (const real of [wantReal, !wantReal]) {
      const c = pool.filter((w) => w.band === BANDS[b] && w.real === real && !used.has(w.key));
      if (c.length) return c[hash32(`${run.seed}|${run.shown.length}|${b}|${real}`) % c.length];
    }
  }
  return null;
}

export type RasView =
  | { stage: "ready"; total: null; seconds: number }
  | { stage: "word"; index: number; total: number; text: string; seconds: number; msLeft: number }
  | { stage: "done"; total: number; answered: number };

export function projectRasView(stored: unknown, now = Date.now()): RasView {
  const progress = readStageProgress(stored, RAS_PROGRESS_START);
  const run = readRasRun(stored);
  if (!run || progress.stage === "ready") return { stage: "ready", total: null, seconds: RAS_SECONDS };
  if (progress.stage === "done" || run.answers.length >= run.length) return { stage: "done", total: run.length, answered: run.answers.length };
  const cur = run.shown[run.answers.length];
  return { stage: "word", index: run.answers.length, total: run.length, text: cur.text, seconds: RAS_SECONDS, msLeft: Math.max(0, cur.at + RAS_SECONDS * 1000 - now) };
}

export function advanceRas(stored: unknown, step: RasStep, ctx: StageContext): StageAdvance {
  const pool = (ctx.pool ?? []) as PoolWord[];
  const now = ctx.now ?? Date.now();
  const run = readRasRun(stored);
  if (step.kind === "start") {
    if (run) return { ok: false, error: "This run has already started." };
    if (pool.length < RAS_MAX_WORDS) return { ok: false, error: "Not enough words to run Read and Select." };
    const seed = hash32(ctx.seed ?? String(now));
    const length = RAS_MIN_WORDS + (seed % (RAS_MAX_WORDS - RAS_MIN_WORDS + 1));
    const first = pickNext(pool, { shown: [], answers: [], seed })!;
    const next: RasRun = { kind: "ras", length, seed, shown: [{ key: first.key, text: first.text, band: first.band, at: now }], answers: [] };
    return { ok: true, progress: { stage: "word", turn: 0 }, patch: { run: next } };
  }
  if (!run) return { ok: false, error: "Start the run first." };
  if (run.answers.length >= run.length) return { ok: false, error: "This run is finished." };
  if (step.index !== run.answers.length) return { ok: false, error: `Word ${run.answers.length + 1} is the current word; word ${step.index + 1} is not available.` };
  const cur = run.shown[run.answers.length];
  const w = pool.find((p) => p.key === cur.key);
  if (!w) return { ok: false, error: "This word is no longer in the bank." };
  const late = now - cur.at > RAS_SECONDS * 1000 + RAS_GRACE_MS;
  const said = late ? "none" : step.said;
  const ok = said !== "none" && (said === "yes") === w.real;
  const answers = [...run.answers, { said, ok, late, real: w.real }];
  const shown = [...run.shown];
  let progress: StageProgress = { stage: "done", turn: answers.length };
  if (answers.length < run.length) {
    const n = pickNext(pool, { shown, answers, seed: run.seed });
    if (n) {
      shown.push({ key: n.key, text: n.text, band: n.band, at: now });
      progress = { stage: "word", turn: answers.length };
    }
  }
  return { ok: true, progress, patch: { run: { ...run, shown, answers: progress.stage === "done" ? answers : answers, length: progress.stage === "done" ? answers.length : run.length } } };
}

export type RasRunDetail = { run: true; words: { text: string; band: Band; real: boolean; said: "yes" | "no" | "none"; correct: boolean; late: boolean }[] };

/** Marks from the stored run (each answer was already marked, with the key and the server's clock, when it was given). */
export function scoreRasRun(run: RasRun): { pointsEarned: number; pointsMax: number; fraction: number; detail: RasRunDetail } {
  const words = run.answers.map((a, i) => ({ text: run.shown[i].text, band: run.shown[i].band, real: a.real, said: a.said, correct: a.ok, late: a.late }));
  const pointsEarned = words.reduce((n, w) => n + (w.correct ? BAND_POINTS[w.band] : 0), 0);
  // Over the WHOLE run, so stopping early never raises the share.
  const pointsMax = Math.max(run.length, words.length) * BAND_POINTS.C;
  return { pointsEarned, pointsMax, fraction: pointsMax ? pointsEarned / pointsMax : 0, detail: { run: true, words } };
}

export const RAS_STAGE_DRIVER: StageDriver = {
  stepSchema: rasStepSchema,
  start: RAS_PROGRESS_START,
  needsPool: true,
  advance: (_payload, stored, step, ctx) => advanceRas(stored, step as RasStep, ctx ?? {}),
  project: (_payload, ctx) => projectRasView(ctx.stored, ctx.now),
};
