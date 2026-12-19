// RR-460 · the FREE PART of the offer, worded from what the code does (the network standard: the offer line plus any free part,
// "worded exactly as the code gives it"). Shown on the home page and the pricing page next to OFFER_LINE.
//
// What the code does (read for RR-460):
//   - RR-476: the objective Reading and Listening tasks (src/lib/det/always-free.ts) are free for everyone. /free serves them with no
//     account; mayStart() always opens them; the submit route asks no door for them. (Read Aloud is objective but recorded: the
//     speaking door holds it.)
//   - src/lib/billing/taste.ts TASTE_AI_LIMITS: the free 48 hours add 1 AI-scored Writing + 1 AI-scored Speaking, and the submit
//     routes ask for a verified email first.
//   - The AI rating of the Interactive Listening summary and the mock test are paid only (hasPaidAccess).
// scripts/gates/rr460.mts derives the same list from the registry and holds the pages to it.

import { DET_TASKS } from "@/lib/det/registry";
import { ALWAYS_FREE_IN_ORDER } from "@/lib/det/always-free";
import { TASTE_AI_LIMITS } from "@/lib/billing/taste";

/** Objective Reading and Listening tasks: free to practice with or without the 48 hours. */
export const ALWAYS_FREE_TASKS = ALWAYS_FREE_IN_ORDER.map((t) => DET_TASKS[t].label);

const list = (xs: readonly string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

export const FREE_PART_LINE =
  `${list(ALWAYS_FREE_TASKS)} are always free to practice, no account needed. ` +
  `The free 48 hours add ${TASTE_AI_LIMITS.WRITING} Writing and ${TASTE_AI_LIMITS.SPEAKING} Speaking task with AI scoring (verified email needed). ` +
  `AI feedback on Interactive Listening summaries and the mock test are part of Pro.`;
