// RR-476 · the PRACTICE clock. The mock's countdown rule (RR-460) now holds outside the mock too: the time of an item runs from the
// moment the server opened it (DetAttempt.startedAt, or the moment the server opened a later part), so a reload never gives fresh time.
// If the time ran out while the learner was away, nothing is sent: the page asks (PracticeAwayChoice).
//
// The numbers are the official ones (DET Question Guide 2026, src/lib/det/official-facts.ts). Read and Select keeps its own clock per
// word, and the speaking tasks are not here: their time starts when the learner presses Record. Pure: no database, no clock of its own.

import type { DetTaskType } from "@prisma/client";
import { isIRv2, readIRRun } from "@/lib/det/tasks/interactive-reading-v2";
import { IL_CONVERSATION_SECONDS, IL_SUMMARY_SECONDS } from "@/lib/det/il-stages";
import { IW_PART1_SECONDS, IW_PART2_SECONDS, IW_PREP_SECONDS } from "@/lib/det/tasks/interactive-writing";
import { partStartedAt } from "@/lib/det/staged";

/** Tasks with one clock for the whole item, in seconds (planning time included). */
export const SINGLE_CLOCK_SECONDS: Partial<Record<DetTaskType, number>> = {
  FILL_IN_THE_BLANKS: 20,
  READ_AND_COMPLETE: 3 * 60,
  LISTEN_AND_TYPE: 60,
  WRITE_ABOUT_THE_PHOTO: 60,
  WRITING_SAMPLE: 30 + 5 * 60,
};

const stageOf = (stored: unknown): string => {
  const s = (stored as { progress?: { stage?: unknown } } | null | undefined)?.progress?.stage;
  return typeof s === "string" ? s : "";
};

/** When the time of this item (or of its current part) is over, in ms; null when it has no running clock. */
export function practiceDeadline(taskType: DetTaskType, startedAt: number, stored: unknown, payload?: unknown): number | null {
  const single = SINGLE_CLOCK_SECONDS[taskType];
  if (single) return startedAt + single * 1000;
  if (taskType === "INTERACTIVE_WRITING") {
    return stageOf(stored) === "2" ? (partStartedAt(stored) ?? startedAt) + IW_PART2_SECONDS * 1000 : startedAt + (IW_PREP_SECONDS + IW_PART1_SECONDS) * 1000;
  }
  if (taskType === "INTERACTIVE_LISTENING") {
    return stageOf(stored) === "C" ? (partStartedAt(stored) ?? startedAt) + IL_SUMMARY_SECONDS * 1000 : startedAt + IL_CONVERSATION_SECONDS * 1000;
  }
  if (taskType === "INTERACTIVE_READING" && isIRv2(payload)) {
    const run = readIRRun(stored);
    if (!run || stageOf(stored) !== "q") return null;
    return run.startedAt + (payload as { minutes: number }).minutes * 60_000;
  }
  return null;
}

/** A zero noticed this late means the learner was not there when it happened. */
export const AWAY_AFTER_MS = 8_000;

export function practiceAway(deadline: number | null, now: number): boolean {
  return deadline !== null && now > deadline + AWAY_AFTER_MS;
}
