// The single source of truth for the Duolingo English Test scale in AlmiDET.
//
// DET reports scores from 10 to 160 in increments of 5 (verified 2026-06-24).
// AlmiDET turns practice performance into an HONEST per-skill estimate RANGE on
// this scale — deliberately wide, because a practice task is not a calibrated
// adaptive test. We never output a single precise number. The overall follows
// the official rule (average of the four subscores, rounded up to the next 0 or
// 5) and is applied to each END of the subscore ranges, so it is a range too.
//
// The performance→range buckets below are a documented practice heuristic, not
// DET's scoring algorithm. They are intentionally conservative and overlapping.

import type { Range } from "@/lib/det/types";

export const DET_MIN = 10;
export const DET_MAX = 160;
export const DET_STEP = 5;

/** Clamp to [10,160] and snap to the nearest multiple of 5 — the DET grid. */
export function snapToScale(n: number): number {
  const clamped = Math.min(DET_MAX, Math.max(DET_MIN, n));
  return Math.round(clamped / DET_STEP) * DET_STEP;
}

/**
 * The official overall rule (DET Question Guide 2026, "How Your Score Works"):
 * the average of the four subscores; an average that falls between two scores
 * is rounded UP to the next score ending in 0 or 5. Needs exactly four values.
 */
export function overallFromSubscores(four: readonly number[]): number {
  if (four.length !== 4) throw new Error(`the overall needs 4 subscores, got ${four.length}`);
  const avg = four.reduce((s, n) => s + n, 0) / 4;
  const up = Math.ceil(avg / DET_STEP - 1e-9) * DET_STEP;
  return Math.min(DET_MAX, Math.max(DET_MIN, up));
}

export function snapRange(lo: number, hi: number): Range {
  const a = snapToScale(Math.min(lo, hi));
  const b = snapToScale(Math.max(lo, hi));
  return [a, b] as const;
}

// Coarse performance buckets. `fraction` is 0..1 — share of the available
// quality signal earned (objective: correct/total; productive: trait level
// normalised to 0..1). Each maps to a wide, humble range on the 10–160 scale.
const BUCKETS: { min: number; range: Range; label: string }[] = [
  { min: 0.0, range: [10, 55], label: "Foundational" },
  { min: 0.4, range: [40, 75], label: "Developing" },
  { min: 0.6, range: [60, 95], label: "Developing" },
  { min: 0.75, range: [80, 115], label: "Approaching readiness" },
  { min: 0.85, range: [100, 135], label: "Approaching readiness" },
  { min: 0.93, range: [120, 160], label: "Strong practice range" },
];

/** Map a 0..1 performance fraction to a practice-estimate range on 10–160. */
export function fractionToRange(fraction: number): Range {
  const f = Math.min(1, Math.max(0, fraction));
  let chosen = BUCKETS[0];
  for (const b of BUCKETS) {
    if (f >= b.min) chosen = b;
  }
  return snapRange(chosen.range[0], chosen.range[1]);
}

export type ReadinessBand =
  | "Foundational"
  | "Developing"
  | "Approaching readiness"
  | "Strong practice range";

/** Honest readiness label from a representative score (range midpoint). Coarse
 *  on purpose — a label, never a number we'd defend as a DET score. */
export function readinessBand(midpoint: number): ReadinessBand {
  if (midpoint >= 120) return "Strong practice range";
  if (midpoint >= 90) return "Approaching readiness";
  if (midpoint >= 55) return "Developing";
  return "Foundational";
}

export function rangeMidpoint(range: Range): number {
  return (range[0] + range[1]) / 2;
}

export type CefrBand = "A1–A2" | "B1" | "B2" | "C1" | "C2";

/** RR-476 · the CEFR bands Duolingo publishes for the 10–160 scale (DET Scoring Guide for Teachers, 2026): 155–160 C2, 130–150 C1,
 *  100–125 B2, 60–95 B1, 10–55 A1–A2 (the guide gives no exact line between A1 and A2, so none is invented). The thresholds used before
 *  RR-476 were approximations and gave a band too high in several places. */
export function cefrHint(score: number): CefrBand {
  const s = snapToScale(score);
  if (s >= 155) return "C2";
  if (s >= 130) return "C1";
  if (s >= 100) return "B2";
  if (s >= 60) return "B1";
  return "A1–A2";
}

/** The CEFR band or bands a practice range covers, e.g. "B1–B2". */
export function cefrOfRange(range: Range): string {
  const a = cefrHint(range[0]);
  const b = cefrHint(range[1]);
  return a === b ? a : `${a.split("–")[0]}–${b.split("–").pop()}`;
}

/** Format a range for display, e.g. "95–110". */
export function formatRange(range: Range): string {
  return `${range[0]}–${range[1]}`;
}
