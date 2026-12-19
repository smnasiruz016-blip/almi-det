// RR-419 · the pure half of the session engine: scored attempts → the four
// honest subscore ranges (+ the overall range when all four have evidence).
// No database import, so the dashboard and the tests can use it directly.

import type { DetTaskType } from "@prisma/client";
import { DET_TASKS } from "@/lib/det/registry";
import { fractionToRange, snapRange } from "@/lib/det/scale";
import { combineSubscores, overallRange } from "@/lib/det/subscores";
import type { DetSkill, Range, SubscoreEstimate, SubscoreKey } from "@/lib/det/types";
import { SKILL_SUBSCORE } from "@/lib/det/types";

function fractionOf(a: { pointsEarned: number; pointsMax: number }): number {
  return a.pointsMax ? a.pointsEarned / a.pointsMax : 0;
}

function summaryFraction(feedback: unknown): number | null {
  const s = (feedback as { summaryPoints?: { earned?: unknown; max?: unknown } } | null | undefined)?.summaryPoints;
  return s && typeof s.earned === "number" && typeof s.max === "number" && s.max > 0 ? s.earned / s.max : null;
}

export function averageRanges(ranges: Range[]): Range {
  const lo = ranges.reduce((s, r) => s + r[0], 0) / ranges.length;
  const hi = ranges.reduce((s, r) => s + r[1], 0) / ranges.length;
  return snapRange(lo, hi);
}

/**
 * Honest subscore ranges (Listening, Speaking, Reading, Writing) from scored
 * attempts, derived from each attempt's task type and points — never from the
 * stored subscoreEstimate JSON, whose keys changed in RR-419 (old rows carry the
 * retired integrated-subscore keys and must still display correctly).
 *
 * `overall` is the official rule applied to each end of the four ranges, and is
 * null until all four skills have evidence.
 */
export function aggregateSession(
  attempts: { taskType: DetTaskType; status: string; pointsEarned: number; pointsMax: number; feedback?: unknown }[],
): { estimate: SubscoreEstimate; overall: Range | null; counts: Record<SubscoreKey, number> } {
  const bySkillRanges: Partial<Record<DetSkill, Range[]>> = {};
  const counts: Record<SubscoreKey, number> = { listening: 0, speaking: 0, reading: 0, writing: 0 };
  for (const a of attempts) {
    if (a.status !== "SCORED" || !a.pointsMax) continue;
    const def = DET_TASKS[a.taskType];
    if (!def) continue;
    (bySkillRanges[def.skill] ??= []).push(fractionToRange(fractionOf(a)));
    counts[SKILL_SUBSCORE[def.skill]]++;
    // RR-476: Summarize the Conversation counts toward Writing as well as Listening (DET Question Guide 2026). Its own points are kept
    // on the feedback of a rated summary; an attempt without them (not rated, or rated before RR-476) adds nothing to Writing.
    const s = summaryFraction(a.feedback);
    if (s !== null) {
      (bySkillRanges.WRITING ??= []).push(fractionToRange(s));
      counts.writing++;
    }
  }
  const bySkill: Partial<Record<DetSkill, Range>> = {};
  for (const skill of Object.keys(bySkillRanges) as DetSkill[]) {
    bySkill[skill] = averageRanges(bySkillRanges[skill]!);
  }
  const estimate = combineSubscores(bySkill);
  return { estimate, overall: overallRange(estimate), counts };
}
