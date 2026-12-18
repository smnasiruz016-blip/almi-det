// RR-460 · the FREE PART of the offer, worded from what the code does (the network standard: the offer line plus any free part,
// "worded exactly as the code gives it"). Shown on the home page and the pricing page next to OFFER_LINE.
//
// What the code does (read for RR-460):
//   - src/app/(app)/practice/[task]/page.tsx mayStart(): a task whose scoringMode is not "AI" may always be started;
//     src/app/api/det/submit/route.ts asks no door for a DETERMINISTIC task that is not a speaking task. So the objective Reading
//     and Listening tasks stay free after the 48 hours. (Read Aloud is objective but recorded: the speaking door holds it.)
//   - src/lib/billing/taste.ts TASTE_AI_LIMITS: the free 48 hours add 1 AI-scored Writing + 1 AI-scored Speaking, and the submit
//     routes ask for a verified email first.
//   - Interactive Listening (AI-rated summary) and the mock test are paid only (hasPaidAccess).
// scripts/gates/rr460.mts derives the same list from the registry and holds the pages to it.

import { DET_TASKS, TASK_ORDER } from "@/lib/det/registry";
import { TASTE_AI_LIMITS } from "@/lib/billing/taste";

/** Objective Reading and Listening tasks: free to practice with or without the 48 hours. */
export const ALWAYS_FREE_TASKS = TASK_ORDER.filter(
  (t) => DET_TASKS[t].live && DET_TASKS[t].scoringMode !== "AI" && DET_TASKS[t].skill !== "SPEAKING",
).map((t) => DET_TASKS[t].label);

const list = (xs: readonly string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

export const FREE_PART_LINE =
  `${list(ALWAYS_FREE_TASKS)} stay free to practice after the 48 hours. ` +
  `The free 48 hours add ${TASTE_AI_LIMITS.WRITING} Writing and ${TASTE_AI_LIMITS.SPEAKING} Speaking task with AI scoring (verified email needed). ` +
  `Interactive Listening and the mock test are part of Pro.`;
