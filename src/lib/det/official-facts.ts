// RR-419 (DET-16/17, design addendum): the official per-task facts, taken from
// the DET Question Guide (2026), one section per task. Numbers only — no
// sentence of the guide is reproduced. A task the 2026 guide does not list
// (Read Aloud, Listen, Then Speak) has NO official facts: AlmiDET keeps it as
// extra practice and says so, rather than inventing a time or a count.
//
// The "How the DET works" timings (about 1 hour: 5 minutes of setup, about 45
// minutes of adaptive questions, about 10 minutes for the writing and speaking
// samples) come from the official DET site, as stated in the RR-419 command.
// No other test-level number appears without an official source.

import type { DetTaskType } from "@prisma/client";
import type { DetSkill } from "@/lib/det/types";

export type OfficialFacts = {
  /** Answer time, as the guide gives it. */
  time: string;
  /** Preparation time ("None" when the guide says none). */
  prep: string;
  /** How many appear in one test. */
  perTest: string;
  /** The subscore(s) it counts toward, as the guide names them. */
  subscore: string;
  /** The guide section the facts come from (page number in the 2026 guide). */
  source: string;
};

export const OFFICIAL_FACTS: Partial<Record<DetTaskType, OfficialFacts>> = {
  READ_AND_SELECT: { time: "5 seconds per word", prep: "None", perTest: "15–18 words", subscore: "Reading", source: "Read and Select, p. 1" },
  FILL_IN_THE_BLANKS: { time: "20 seconds", prep: "None", perTest: "6–9", subscore: "Reading", source: "Fill in the Blanks, p. 2" },
  READ_AND_COMPLETE: { time: "3 minutes", prep: "None", perTest: "3–6", subscore: "Reading", source: "Read and Complete, p. 3" },
  LISTEN_AND_TYPE: { time: "1 minute", prep: "None", perTest: "6–9", subscore: "Listening", source: "Listen and Type, p. 4" },
  INTERACTIVE_READING: { time: "7 or 8 minutes per passage", prep: "None", perTest: "2–3 passages", subscore: "Reading", source: "Interactive Reading: Overview, p. 5" },
  INTERACTIVE_LISTENING: { time: "6 min 30 s, then 75 s to summarize", prep: "None", perTest: "2–3 conversations", subscore: "Listening (the summary also counts for Writing)", source: "Interactive Listening: Overview, p. 11" },
  WRITE_ABOUT_THE_PHOTO: { time: "1 minute", prep: "None", perTest: "3", subscore: "Writing", source: "Write About the Photo, p. 15" },
  INTERACTIVE_WRITING: { time: "5 minutes + 3 minutes", prep: "30 seconds", perTest: "1 (in 2 parts)", subscore: "Writing", source: "Interactive Writing, p. 16" },
  SPEAK_ABOUT_THE_PHOTO: { time: "90 seconds", prep: "20 seconds", perTest: "1", subscore: "Speaking", source: "Speak About the Photo, p. 17" },
  READ_THEN_SPEAK: { time: "90 seconds", prep: "20 seconds", perTest: "1", subscore: "Speaking", source: "Read, Then Speak, p. 18" },
  INTERACTIVE_SPEAKING: { time: "35 seconds per answer", prep: "None", perTest: "1 set of 6–8 questions", subscore: "Speaking", source: "Interactive Speaking, p. 19" },
  WRITING_SAMPLE: { time: "5 minutes", prep: "30 seconds", perTest: "1", subscore: "Writing", source: "Writing Sample, p. 20" },
  SPEAKING_SAMPLE: { time: "3 minutes", prep: "30 seconds", perTest: "1", subscore: "Speaking", source: "Speaking Sample, p. 21" },
};

/** The test as a whole (official DET site). Minutes. */
export const HOW_THE_DET_WORKS = {
  totalLabel: "About 1 hour",
  steps: [
    { minutes: 5, label: "Setup", detail: "A short setup before the questions begin." },
    { minutes: 45, label: "Adaptive questions", detail: "Questions that get harder or easier as you answer." },
    { minutes: 10, label: "Writing and speaking samples", detail: "The Writing Sample and the Speaking Sample." },
  ],
} as const;

/** The tab a task sits under on the home page and in the dashboard. */
export type SkillTab = DetSkill | "EXTRA";
