// Who may start a practice task. Moved out of src/app/(app)/practice/[task]/page.tsx by RR-465 so the "Next item" action (a learner
// whose time ran out under the AI floor) starts the next item under the same rule as "Begin practice".

import { hasPaidAccess } from "@/lib/billing/plans";
import { hasPracticeAccess } from "@/lib/billing/free-access";
import type { DetSkill } from "@/lib/det/types";

/** RR-397: inside the free 48 hours from sign-up (no card), the AI-rated Writing and Speaking tasks open too; the submit
 *  routes hold them to 1 AI-scored Writing + 1 AI-scored Speaking (aiGate). Interactive Listening and the mock stay Pro. */
const OPEN_IN_FREE_48: DetSkill[] = ["WRITING", "SPEAKING"];

export function mayStart(def: { scoringMode: string; skill: DetSkill }, user: Parameters<typeof hasPracticeAccess>[0]): boolean {
  if (def.scoringMode !== "AI") return true;
  return OPEN_IN_FREE_48.includes(def.skill) ? hasPracticeAccess(user) : hasPaidAccess(user);
}
