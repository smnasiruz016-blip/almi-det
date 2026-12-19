// Who may start a practice task. Moved out of src/app/(app)/practice/[task]/page.tsx by RR-465 so the "Next item" action (a learner
// whose time ran out under the AI floor) starts the next item under the same rule as "Begin practice".

import { hasPaidAccess } from "@/lib/billing/plans";
import { hasPracticeAccess } from "@/lib/billing/free-access";
import type { DetSkill } from "@/lib/det/types";
import type { DetTaskType } from "@prisma/client";
import { isAlwaysFree } from "@/lib/det/always-free";

/** RR-397: inside the free 48 hours from sign-up (no card), the AI-rated Writing and Speaking tasks open too; the submit
 *  routes hold them to 1 AI-scored Writing + 1 AI-scored Speaking (aiGate). RR-476: objective practice, Interactive Listening
 *  included, is always free (src/lib/det/always-free.ts); the mock stays Pro. */
const OPEN_IN_FREE_48: DetSkill[] = ["WRITING", "SPEAKING"];

export function mayStart(def: { taskType: DetTaskType; scoringMode: string; skill: DetSkill }, user: Parameters<typeof hasPracticeAccess>[0]): boolean {
  if (isAlwaysFree(def.taskType)) return true;
  if (def.scoringMode !== "AI") return true;
  return OPEN_IN_FREE_48.includes(def.skill) ? hasPracticeAccess(user) : hasPaidAccess(user);
}
