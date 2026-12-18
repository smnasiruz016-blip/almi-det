// RR-465 · what a timed writing PRACTICE item does when its own timer reaches zero.
//
// Before RR-465, Write About the Photo locked the text at zero and kept Submit disabled under the AI floor: a learner with fewer
// than MIN_AI_WORDS real words had no way out. The rule now, for every timed writing practice item:
//
//   running      time is left: write as usual
//   submit       zero, at or over the floor: what was written goes for feedback, as before
//   under-floor  zero, under the floor: the honest line (TIME_UP_FLOOR_LINE) with "Try again" (same item, clock restarted, text
//                kept and editable) and "Next item" (the next item from the learner's picker). Nothing is sent.
//   mock         inside the mock: unchanged, the mock's own section clock ends the section (MockSection + useMockTimeUp)
//
// Pure (no React, no database), so scripts/gates/rr465-det-timeup.mts can run it.

import { MIN_AI_WORDS, belowAiFloor } from "@/lib/det/words";

export const TIME_UP_FLOOR_LINE = `Time is up: at least ${MIN_AI_WORDS} words are needed for feedback`;
export const TRY_AGAIN_LABEL = "Try again";
export const NEXT_ITEM_LABEL = "Next item";

export type TimeUpOutcome = "running" | "submit" | "under-floor" | "mock";

export function timeUpOutcome(input: { secondsLeft: number; text: string | null | undefined; inMock: boolean }): TimeUpOutcome {
  if (input.secondsLeft > 0) return "running";
  if (input.inMock) return "mock";
  return belowAiFloor(input.text) ? "under-floor" : "submit";
}
