// RR-460 · the mock's section clock (the RR-458/RR-460 mock countdown standard).
//
// Each mock step is a "section" with its own deadline. The deadline lives on the SERVER: the step's DetAttempt.startedAt (set when
// the step is created, i.e. when it is first shown) plus the section's minutes, so a reload or a new visit never gives fresh time.
//
// The minutes are the official answer + preparation time for ONE item of the type (the DET Question Guide 2026, as recorded in
// src/lib/det/official-facts.ts, read for RR-419), plus MOCK_GRACE_SECONDS for loading, the microphone prompt and the upload.
// Where the guide gives a range (Read and Select 15–18 words, Interactive Reading 7 or 8 minutes, Interactive Speaking 6–8
// questions) the top of the range is used, so the clock never ends a section before its own task timer would.
//
// Pure: no database, no clock of its own (`now` is passed in).

import type { DetTaskType } from "@prisma/client";

/** Seconds per mock section: the official time + preparation for one item of the type (top of any range). */
export const MOCK_SECTION_SECONDS: Record<DetTaskType, number> = {
  READ_AND_SELECT: 18 * 5, // 5 seconds per word, 15–18 words
  FILL_IN_THE_BLANKS: 20,
  READ_AND_COMPLETE: 3 * 60,
  INTERACTIVE_READING: 8 * 60, // 7 or 8 minutes per passage
  LISTEN_AND_TYPE: 60,
  INTERACTIVE_LISTENING: 6 * 60 + 30 + 75, // 6 min 30 s, then 75 s to summarize
  WRITE_ABOUT_THE_PHOTO: 60,
  INTERACTIVE_WRITING: 30 + 5 * 60 + 3 * 60, // 30 s to read, 5 minutes + 3 minutes
  WRITING_SAMPLE: 30 + 5 * 60, // 30 s to prepare, 5 minutes
  READ_THEN_SPEAK: 20 + 90, // 20 s to prepare, 90 s
  SPEAKING_SAMPLE: 30 + 3 * 60, // 30 s to prepare, 3 minutes
  INTERACTIVE_SPEAKING: 8 * (35 + 15), // 35 s per answer, 6–8 questions, + ~15 s to hear each question
  SPEAK_ABOUT_THE_PHOTO: 20 + 90, // 20 s to prepare, 90 s
  // Extra practice, never in the mock (RR-419 DET-12); listed so the record is total.
  READ_ALOUD: 60,
  LISTEN_THEN_SPEAK: 20 + 90,
};

/** Added to every section: page load, the microphone permission prompt, and the upload/scoring request. */
export const MOCK_GRACE_SECONDS = 30;

export function mockSectionSeconds(taskType: DetTaskType): number {
  return (MOCK_SECTION_SECONDS[taskType] ?? 0) + MOCK_GRACE_SECONDS;
}

/** The section's deadline (ms since epoch), from the server's start time of the step. */
export function mockSectionDeadline(startedAt: Date, taskType: DetTaskType): number {
  return startedAt.getTime() + mockSectionSeconds(taskType) * 1000;
}

export type MockSectionState = { deadline: number; secondsLeft: number; expired: boolean };

export function mockSectionState(startedAt: Date, taskType: DetTaskType, now: number): MockSectionState {
  const deadline = mockSectionDeadline(startedAt, taskType);
  const secondsLeft = Math.max(0, Math.ceil((deadline - now) / 1000));
  return { deadline, secondsLeft, expired: now >= deadline };
}

/** What the learner may do with a mock section on the server:
 *  - "timeup": the clock reached zero while the learner was on the page: allowed from 2 s before the deadline (clock skew) to
 *    TIMEUP_WINDOW_MS after it (the clock first waits for the answers the composers send at zero). Later than that the learner was
 *    not there when it ended, so it is the "away" case and needs their explicit choice;
 *  - "submit" / "restart": the explicit choice after the time ran out while away (only once the deadline has passed). */
export type MockCloseAction = "timeup" | "submit" | "restart";

export const TIMEUP_WINDOW_MS = 60_000;

export function mockCloseAllowed(action: MockCloseAction, state: MockSectionState, now: number): boolean {
  if (action === "timeup") return now >= state.deadline - 2000 && now <= state.deadline + TIMEUP_WINDOW_MS;
  return state.expired;
}
