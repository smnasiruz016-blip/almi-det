// RR-476 (owner, 19 Dec 2026) · objective practice is FREE FOR EVERYONE, with or without an account, before, during and after the free
// 48 hours. One list, read by the free pages, the practice start rule, the submit route and the offer line.
//
// Interactive Listening is on it: Listen and Complete and Listen and Respond are marked from a key. Its summary is AI-rated only for
// Pro; everybody else gets the points a full summary covers and a model summary, to check their own.

import type { DetTaskType } from "@prisma/client";
import { DET_TASKS, TASK_ORDER } from "@/lib/det/registry";

export const ALWAYS_FREE_TYPES: readonly DetTaskType[] = [
  "READ_AND_SELECT",
  "FILL_IN_THE_BLANKS",
  "READ_AND_COMPLETE",
  "LISTEN_AND_TYPE",
  "INTERACTIVE_READING",
  "INTERACTIVE_LISTENING",
];

export const isAlwaysFree = (t: DetTaskType): boolean => ALWAYS_FREE_TYPES.includes(t);

/** In the order the site lists its tasks. */
export const ALWAYS_FREE_IN_ORDER: DetTaskType[] = TASK_ORDER.filter((t) => DET_TASKS[t].live && isAlwaysFree(t));
