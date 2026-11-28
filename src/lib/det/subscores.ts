// Maps practice evidence onto the four DET subscores.
//
// RR-419 (DET-14): the 2026 DET reports four subscores — Listening, Speaking,
// Reading and Writing — each 10–160, and an overall that is their average,
// rounded up to the next score ending in 0 or 5 (DET Question Guide 2026,
// "How Your Score Works"). One subscore per skill, so a practice task informs
// exactly one subscore: the one for its skill.
//
// AlmiDET shows each subscore as an honest practice RANGE. A subscore with no
// practice is null ("not practiced yet"), never a guess. The overall range is
// shown only when all four subscores have evidence, because an "average of
// four" computed over two would be a different, invented number.

import type { DetSkill, Range, SubscoreEstimate, SubscoreKey } from "@/lib/det/types";
import { SKILL_SUBSCORE, SUBSCORE_KEYS } from "@/lib/det/types";
import {
  overallFromSubscores,
  rangeMidpoint,
  readinessBand,
  type ReadinessBand,
} from "@/lib/det/scale";

/** The subscore each skill feeds — one, its own (kept as a list for the registry). */
export const SKILL_FEEDS: Record<DetSkill, SubscoreKey[]> = {
  READING: [SKILL_SUBSCORE.READING],
  WRITING: [SKILL_SUBSCORE.WRITING],
  LISTENING: [SKILL_SUBSCORE.LISTENING],
  SPEAKING: [SKILL_SUBSCORE.SPEAKING],
};

export function emptyEstimate(): SubscoreEstimate {
  return { listening: null, speaking: null, reading: null, writing: null };
}

/** One skill's practice range as a subscore estimate (the single-task case). */
export function subscoreEstimateFromSkill(skill: DetSkill, skillRange: Range): SubscoreEstimate {
  const out = emptyEstimate();
  out[SKILL_SUBSCORE[skill]] = skillRange;
  return out;
}

/** Per-skill ranges → the four subscores. A skill with no evidence stays null. */
export function combineSubscores(bySkill: Partial<Record<DetSkill, Range>>): SubscoreEstimate {
  const out = emptyEstimate();
  for (const skill of Object.keys(bySkill) as DetSkill[]) {
    const r = bySkill[skill];
    if (r) out[SKILL_SUBSCORE[skill]] = r;
  }
  return out;
}

/** The subscores that have evidence. */
export function practicedSubscores(estimate: SubscoreEstimate): SubscoreKey[] {
  return SUBSCORE_KEYS.filter((k) => estimate[k] !== null);
}

/**
 * The overall practice RANGE, by the official rule applied to each end of the
 * four ranges. null unless all four subscores have evidence.
 */
export function overallRange(estimate: SubscoreEstimate): Range | null {
  const rs = SUBSCORE_KEYS.map((k) => estimate[k]);
  if (rs.some((r) => r === null)) return null;
  const four = rs as Range[];
  return [overallFromSubscores(four.map((r) => r[0])), overallFromSubscores(four.map((r) => r[1]))] as const;
}

/**
 * READINESS BAND (a label, never a number) from the subscores that have
 * evidence. null if nothing has been practiced.
 */
export function overallReadiness(estimate: SubscoreEstimate): ReadinessBand | null {
  const mids = practicedSubscores(estimate).map((k) => rangeMidpoint(estimate[k]!));
  if (mids.length === 0) return null;
  return readinessBand(mids.reduce((s, n) => s + n, 0) / mids.length);
}
