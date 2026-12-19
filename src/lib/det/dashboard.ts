// RR-419 (DET-18) · what the practice dashboard shows, from the learner's own
// scored attempts and nothing else. Pure (no database), so it is tested without
// one; the page does the single query.
//
// Ranges: per skill, the most recent RECENT_PER_SKILL scored attempts, through
// the same fractionToRange + aggregate path every result page uses. Extra
// practice (not in the 2026 test) still counts toward its skill — it is real
// speaking practice — but is never what "next practice" recommends.

import type { DetTaskType } from "@prisma/client";
import { DET_TASKS, TASK_ORDER } from "@/lib/det/registry";
import { aggregateSession } from "@/lib/det/session-aggregate";
import type { Range, SubscoreEstimate, SubscoreKey } from "@/lib/det/types";
import { SKILL_SUBSCORE, SUBSCORE_KEYS, SUBSCORE_LABEL } from "@/lib/det/types";
import { rangeMidpoint } from "@/lib/det/scale";

export const RECENT_PER_SKILL = 10;

export type DashAttempt = {
  taskType: DetTaskType;
  status: string;
  pointsEarned: number;
  pointsMax: number;
  submittedAt: Date | null;
  /** RR-476: a rated Interactive Listening summary also counts for Writing (session-aggregate.ts) */
  feedback?: unknown;
};

export type Dashboard = {
  estimate: SubscoreEstimate;
  overall: Range | null;
  counts: Record<SubscoreKey, number>;
  totalScored: number;
  practicedSkills: number;
  /** official (non-extra) task types tried at least once, and how many exist */
  typesTried: number;
  typesTotal: number;
  scoredLast7Days: number;
  /** RR-421: official task types with a scored attempt in the last 7 days (the dashboard's weekly ring) */
  typesTriedThisWeek: number;
  next: { taskType: DetTaskType; skill: SubscoreKey; reason: string };
};

const OFFICIAL_TYPES = TASK_ORDER.filter((t) => DET_TASKS[t].live && !DET_TASKS[t].extraPractice);

export function buildDashboard(all: DashAttempt[], now = new Date()): Dashboard {
  const scored = all
    .filter((a) => a.status === "SCORED" && a.pointsMax > 0 && DET_TASKS[a.taskType])
    .sort((a, b) => (b.submittedAt?.getTime() ?? 0) - (a.submittedAt?.getTime() ?? 0));

  const perSkill: Record<SubscoreKey, DashAttempt[]> = { listening: [], speaking: [], reading: [], writing: [] };
  for (const a of scored) {
    const k = SKILL_SUBSCORE[DET_TASKS[a.taskType].skill];
    if (perSkill[k].length < RECENT_PER_SKILL) perSkill[k].push(a);
  }
  const recent = SUBSCORE_KEYS.flatMap((k) => perSkill[k]);
  const { estimate, overall } = aggregateSession(recent);

  const counts: Record<SubscoreKey, number> = { listening: 0, speaking: 0, reading: 0, writing: 0 };
  for (const a of scored) counts[SKILL_SUBSCORE[DET_TASKS[a.taskType].skill]]++;

  const tried = new Set(scored.map((a) => a.taskType));
  const weekAgo = now.getTime() - 7 * 86_400_000;

  return {
    estimate,
    overall,
    counts,
    totalScored: scored.length,
    practicedSkills: SUBSCORE_KEYS.filter((k) => estimate[k] !== null).length,
    typesTried: OFFICIAL_TYPES.filter((t) => tried.has(t)).length,
    typesTotal: OFFICIAL_TYPES.length,
    scoredLast7Days: scored.filter((a) => (a.submittedAt?.getTime() ?? 0) >= weekAgo).length,
    typesTriedThisWeek: OFFICIAL_TYPES.filter((t) => scored.some((a) => a.taskType === t && (a.submittedAt?.getTime() ?? 0) >= weekAgo)).length,
    next: nextPractice(estimate, tried),
  };
}

/**
 * The one recommended next step, with a reason that is TRUE of the data:
 *   1. a skill with no practice yet (in the order the DET reports them);
 *   2. otherwise the skill with the lowest range midpoint.
 * Within that skill, an official task type not tried yet, else its first type.
 */
export function nextPractice(estimate: SubscoreEstimate, tried: Set<DetTaskType>): Dashboard["next"] {
  const missing = SUBSCORE_KEYS.find((k) => estimate[k] === null);
  let skill: SubscoreKey;
  let why: string;
  if (missing) {
    skill = missing;
    why = `You have no scored ${SUBSCORE_LABEL[missing]} practice yet.`;
  } else {
    skill = [...SUBSCORE_KEYS].sort((a, b) => rangeMidpoint(estimate[a]!) - rangeMidpoint(estimate[b]!))[0];
    why = `${SUBSCORE_LABEL[skill]} is your lowest practice range right now (${estimate[skill]![0]}–${estimate[skill]![1]}).`;
  }
  const types = OFFICIAL_TYPES.filter((t) => SKILL_SUBSCORE[DET_TASKS[t].skill] === skill);
  const fresh = types.find((t) => !tried.has(t));
  const taskType = fresh ?? types[0];
  const reason = fresh && tried.size > 0 ? `${why} You have not tried ${DET_TASKS[taskType].label} yet.` : why;
  return { taskType, skill, reason };
}
