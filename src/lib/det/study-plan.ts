// RR-476 · the study plan: what to practice on each of the next seven days, from the learner's own ranges and test date. Rules only, no AI
// and nothing stored: the target and the date stay in the browser (TargetPlanner), the ranges are the dashboard's.
//
// The rule: every day opens with the skill that is furthest behind, the second task moves through the other skills, and every task type of
// a skill gets its turn. The day before the test is light, and nothing is planned on the test day or after it. Pure.

import type { DetTaskType } from "@prisma/client";
import { DET_TASKS, TASK_ORDER } from "@/lib/det/registry";
import { SKILL_SUBSCORE, SUBSCORE_KEYS, type SubscoreEstimate, type SubscoreKey } from "@/lib/det/types";
import { rangeMidpoint } from "@/lib/det/scale";

export type PlanTask = { slug: string; label: string; skill: SubscoreKey };
export type PlanDay = { offset: number; kind: "practice" | "mock" | "light"; tasks: PlanTask[] };

const OFFICIAL = TASK_ORDER.filter((t) => DET_TASKS[t].live && !DET_TASKS[t].extraPractice);
const typesOf = (k: SubscoreKey): DetTaskType[] => OFFICIAL.filter((t) => SKILL_SUBSCORE[DET_TASKS[t].skill] === k);

/** Weakest first. A skill with no scored practice comes before all others: nothing is known about it yet. */
export function skillOrder(estimate: SubscoreEstimate): SubscoreKey[] {
  const at = (k: SubscoreKey) => (estimate[k] ? rangeMidpoint(estimate[k]!) : -1);
  return [...SUBSCORE_KEYS].sort((a, b) => at(a) - at(b) || SUBSCORE_KEYS.indexOf(a) - SUBSCORE_KEYS.indexOf(b));
}

/** `daysLeft`: days until the test (0 = today), or null when no date is set. */
export function studyPlan({ estimate, daysLeft }: { estimate: SubscoreEstimate; daysLeft: number | null }): PlanDay[] {
  const [weak, ...rest] = skillOrder(estimate);
  const turn: Partial<Record<SubscoreKey, number>> = {};
  const next = (k: SubscoreKey): PlanTask => {
    const types = typesOf(k);
    const n = turn[k] ?? 0;
    turn[k] = n + 1;
    const d = DET_TASKS[types[n % types.length]];
    return { slug: d.slug, label: d.label, skill: k };
  };
  const length = daysLeft === null ? 7 : Math.max(0, Math.min(7, daysLeft));
  const days: PlanDay[] = [];
  for (let i = 0; i < length; i++) {
    const before = daysLeft === null ? null : daysLeft - i;
    if (before === 1) days.push({ offset: i, kind: "light", tasks: [next(weak)] });
    else if (i === 5 || (before === 2 && i > 0)) days.push({ offset: i, kind: "mock", tasks: [] });
    else days.push({ offset: i, kind: "practice", tasks: [next(weak), next(rest[i % rest.length]), next(rest[(i + 1) % rest.length])] });
  }
  return days;
}
