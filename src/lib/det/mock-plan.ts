// RR-476 · what the two mocks contain. Pure.
//
//   FULL   the official number of each task (DET Question Guide 2026; where the guide gives a range, its smallest number), in the order
//          the guide lists the tasks, with the Writing Sample and the Speaking Sample last. The real test mixes its questions and decides
//          the exact number as it goes; ours is fixed, and the page says so.
//   SHORT  one of each task (two reading passages): the mock AlmiDET had before RR-476.
//
// Every step is an ordinary DetAttempt, so no database change is needed: the plan is the list of task types kept on DetSession.plan.

import type { DetTaskType } from "@prisma/client";
import { DET_TASKS, TASK_ORDER } from "@/lib/det/registry";
import { MOCK_SECTION_SECONDS } from "@/lib/det/mock-clock";

/** The official count per test (the smallest number the guide gives), in order. Read and Select is one run of 15–18 words. */
export const FULL_MOCK_COUNTS: readonly (readonly [DetTaskType, number])[] = [
  ["READ_AND_SELECT", 1],
  ["FILL_IN_THE_BLANKS", 6],
  ["READ_AND_COMPLETE", 3],
  ["LISTEN_AND_TYPE", 6],
  ["INTERACTIVE_READING", 2],
  ["INTERACTIVE_LISTENING", 2],
  ["WRITE_ABOUT_THE_PHOTO", 3],
  ["INTERACTIVE_WRITING", 1],
  ["SPEAK_ABOUT_THE_PHOTO", 1],
  ["READ_THEN_SPEAK", 1],
  ["INTERACTIVE_SPEAKING", 1],
  ["WRITING_SAMPLE", 1],
  ["SPEAKING_SAMPLE", 1],
];

export const FULL_MOCK_PLAN: DetTaskType[] = FULL_MOCK_COUNTS.flatMap(([t, n]) => Array.from({ length: n }, () => t));

const times = (counts: readonly (readonly [DetTaskType, number])[]) => counts.flatMap(([t, n]) => Array.from({ length: n }, () => t));

/** READING and LISTENING are section drills: the tasks of one skill, timed like the mock. */
const DRILLS = {
  READING: times([["READ_AND_SELECT", 1], ["FILL_IN_THE_BLANKS", 3], ["READ_AND_COMPLETE", 1], ["INTERACTIVE_READING", 1]]),
  LISTENING: times([["LISTEN_AND_TYPE", 4], ["INTERACTIVE_LISTENING", 1]]),
} as const;

export type MockKind = "FULL" | "SHORT" | "READING" | "LISTENING";
export const MOCK_KINDS: readonly MockKind[] = ["FULL", "SHORT", "READING", "LISTENING"];
export const MOCK_NAME: Record<MockKind, string> = { FULL: "Full mock", SHORT: "Short mock", READING: "Reading drill", LISTENING: "Listening drill" };

/** One item per task type of the 2026 test, and a second Interactive Reading passage right after the first (one story, one factual). */
export const SHORT_MOCK_PLAN: DetTaskType[] = TASK_ORDER.filter((t) => DET_TASKS[t].live && !DET_TASKS[t].extraPractice).flatMap((t) =>
  t === "INTERACTIVE_READING" ? [t, t] : [t],
);

export const mockPlanFor = (k: MockKind): DetTaskType[] => (k === "FULL" ? FULL_MOCK_PLAN : k === "SHORT" ? SHORT_MOCK_PLAN : [...DRILLS[k]]);

/** Which mock a saved plan is (DetSession.plan). A mock started before RR-476 is the short one. */
export function mockKindOf(plan: unknown): MockKind {
  const key = JSON.stringify(plan);
  return MOCK_KINDS.find((k) => JSON.stringify(mockPlanFor(k)) === key) ?? "SHORT";
}

/** The longest the mock can take: the official times added up, rounded up to 5 minutes. */
export const mockMinutes = (k: MockKind): number => Math.ceil(mockPlanFor(k).reduce((s, t) => s + MOCK_SECTION_SECONDS[t], 0) / 300) * 5;
