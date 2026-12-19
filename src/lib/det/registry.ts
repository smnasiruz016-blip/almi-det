// The data-driven task registry — the single place that knows about DET task
// types. Pages, the practice hub, the sidebar, and the submit route all read
// from here; nothing branches on task type with a hand-written if-chain.
//
//   DET_TASKS    — declarative metadata for every task (incl. not-yet-built).
//   DET_HANDLERS — server scoring dispatch for the LIVE tasks. Each handler
//                  parses its own payload/response and returns a normalized
//                  result, so the submit route is a single map lookup.

import type { DetTaskType } from "@prisma/client";
import type { DetSkill, SubscoreKey } from "@/lib/det/types";
import { SKILL_FEEDS } from "@/lib/det/subscores";
import {
  readAndSelectPayloadSchema,
  readAndSelectResponseSchema,
  scoreReadAndSelect,
} from "@/lib/det/tasks/read-and-select";
import {
  interactiveReadingPayloadSchema,
  interactiveReadingResponseSchema,
  scoreInteractiveReading,
} from "@/lib/det/tasks/interactive-reading";
import {
  readAndCompletePayloadSchema,
  readAndCompleteResponseSchema,
  scoreReadAndComplete,
} from "@/lib/det/tasks/read-and-complete";
import {
  writeAboutPhotoPayloadSchema,
  writeAboutPhotoResponseSchema,
  evaluateWriteAboutPhoto,
} from "@/lib/det/tasks/write-about-the-photo";
import {
  listenAndTypePayloadSchema,
  listenAndTypeResponseSchema,
  scoreListenAndType,
} from "@/lib/det/tasks/listen-and-type";
import {
  speakAboutPhotoPayloadSchema,
  speakAboutPhotoResponseSchema,
  evaluateSpeakAboutPhoto,
} from "@/lib/det/tasks/speak-about-the-photo";
import {
  interactiveListeningPayloadSchema,
  interactiveListeningResponseSchema,
  scoreInteractiveListeningObjective,
} from "@/lib/det/tasks/interactive-listening";
import { evaluateConversationSummary, SUMMARY_POINTS_MAX } from "@/lib/det/tasks/interactive-listening-ai";
import { readILAnswers, readILProgress } from "@/lib/det/il-stages";
import {
  interactiveWritingPayloadSchema,
  interactiveWritingResponseSchema,
  iwSections,
  readIWProgress,
} from "@/lib/det/tasks/interactive-writing";
import {
  writingSamplePayloadSchema,
  writingSampleResponseSchema,
  WS_MIN_WORDS,
} from "@/lib/det/tasks/writing-sample";
import { evaluateWriting } from "@/lib/det/tasks/writing-rater";
import { belowAiFloor, SELF_CHECK_FEEDBACK, tooShortFeedback } from "@/lib/det/words";
import { readStoredAnswers } from "@/lib/det/staged";
import { readRasRun, scoreRasRun } from "@/lib/det/tasks/read-and-select-run";
import { isIRv2, readIRRun, scoreIRv2 } from "@/lib/det/tasks/interactive-reading-v2";

export type ScoringMode = "DETERMINISTIC" | "AI";

export type TaskDef = {
  taskType: DetTaskType;
  slug: string; // URL segment under /practice
  label: string;
  skill: DetSkill;
  scoringMode: ScoringMode;
  feedsSubscores: SubscoreKey[];
  blurb: string; // learner-facing description, AlmiDET's own words (RR-419 DET-16)
  live: boolean; // built in v1 (Phase 2) vs planned
  /** RR-419 DET-12: not in the 2026 test. Kept as extra practice, labelled so,
   *  and never part of a full test. */
  extraPractice?: boolean;
};

// RR-419 (DET-16): every description is written from the DET Question Guide
// (2026) in AlmiDET's own words. No sentence of the guide is copied, and no
// word minimum appears unless the guide gives one (it gives none).
export const DET_TASKS: Record<DetTaskType, TaskDef> = {
  READ_AND_SELECT: {
    taskType: "READ_AND_SELECT",
    slug: "read-and-select",
    label: "Read and Select",
    skill: "READING",
    scoringMode: "DETERMINISTIC",
    feedsSubscores: SKILL_FEEDS.READING,
    blurb:
      "Words appear one by one. Decide quickly whether each is a real English word: Yes or No, with 5 seconds per word. A word left unanswered counts as wrong, and the words get harder or easier as you go.",
    live: true,
  },
  READ_AND_COMPLETE: {
    taskType: "READ_AND_COMPLETE",
    slug: "read-and-complete",
    label: "Read and Complete",
    skill: "READING",
    scoringMode: "DETERMINISTIC",
    feedsSubscores: SKILL_FEEDS.READING,
    blurb:
      "A short paragraph where some words are cut in half. Type the missing endings. The first and last sentences are complete, two gaps are never side by side, and each word is marked on its own: it must be spelled correctly.",
    live: true,
  },
  INTERACTIVE_READING: {
    taskType: "INTERACTIVE_READING",
    slug: "interactive-reading",
    label: "Interactive Reading",
    skill: "READING",
    scoringMode: "DETERMINISTIC",
    feedsSubscores: SKILL_FEEDS.READING,
    blurb:
      "One passage and six questions, one after another: pick the right words for the gaps in the first half, choose the sentence that joins the two halves, highlight two answers in the text, then choose the main idea and the best title.",
    live: true,
  },
  FILL_IN_THE_BLANKS: {
    taskType: "FILL_IN_THE_BLANKS",
    slug: "fill-in-the-blanks",
    label: "Fill in the Blanks",
    skill: "READING",
    scoringMode: "DETERMINISTIC",
    feedsSubscores: SKILL_FEEDS.READING,
    blurb:
      "One sentence with the second half of one word missing. Use the rest of the sentence to work out the word and type its ending. It is right only if it is spelled correctly.",
    live: true,
  },
  LISTEN_AND_TYPE: {
    taskType: "LISTEN_AND_TYPE",
    slug: "listen-and-type",
    label: "Listen and Type",
    skill: "LISTENING",
    scoringMode: "DETERMINISTIC",
    feedsSubscores: SKILL_FEEDS.LISTENING,
    blurb:
      "Hear a sentence and type it exactly. You can play it up to three times. Spelling and punctuation count: the closer your sentence is to the one you heard, the higher your score.",
    live: true,
  },
  // HYBRID, declared AI on purpose: Part C calls the rater, and `scoringMode` is
  // what the submit route reads to decide whether hasPaidAccess() must hold.
  INTERACTIVE_LISTENING: {
    taskType: "INTERACTIVE_LISTENING",
    slug: "interactive-listening",
    label: "Interactive Listening",
    skill: "LISTENING",
    scoringMode: "AI",
    feedsSubscores: ["listening", "writing"], // the summary also counts for Writing (DET Question Guide 2026)
    blurb:
      "A short situation in three parts: complete three sentences about what you heard (the idea counts, not the spelling), choose the best reply at each turn of a conversation, then summarize it in 75 seconds.",
    live: true,
  },
  WRITE_ABOUT_THE_PHOTO: {
    taskType: "WRITE_ABOUT_THE_PHOTO",
    slug: "write-about-the-photo",
    label: "Write About the Photo",
    skill: "WRITING",
    scoringMode: "AI",
    feedsSubscores: SKILL_FEEDS.WRITING,
    blurb:
      "Describe a photo in writing in 1 minute. Go beyond naming things: say what is happening, in full sentences. Rated on content, discourse coherence, grammar and lexis.",
    live: true,
  },
  // PROGRESSIVE — Part 1 locks before Part 2's prompt exists on the wire.
  INTERACTIVE_WRITING: {
    taskType: "INTERACTIVE_WRITING",
    slug: "interactive-writing",
    label: "Interactive Writing",
    skill: "WRITING",
    scoringMode: "AI",
    feedsSubscores: SKILL_FEEDS.WRITING,
    blurb:
      "30 seconds to plan, 5 minutes to answer a question, then 3 minutes for a follow-up on the same topic that asks about an idea you have not written about yet. Both parts are rated together.",
    live: true,
  },
  WRITING_SAMPLE: {
    taskType: "WRITING_SAMPLE",
    slug: "writing-sample",
    label: "Writing Sample",
    skill: "WRITING",
    scoringMode: "AI",
    feedsSubscores: SKILL_FEEDS.WRITING,
    blurb:
      "30 seconds to read and plan, then 5 minutes to write about an experience or an opinion. In the real test it is scored for Writing and the schools you send your results to can read it.",
    live: true,
  },
  // EXTRA PRACTICE (RR-419 DET-12): not part of the 2026 test.
  READ_ALOUD: {
    taskType: "READ_ALOUD",
    slug: "read-aloud",
    label: "Read Aloud",
    skill: "SPEAKING",
    scoringMode: "DETERMINISTIC",
    feedsSubscores: SKILL_FEEDS.SPEAKING,
    blurb:
      "Extra practice — not part of the 2026 test. Read one sentence aloud; we transcribe the recording and check it word by word against the sentence. It measures what was heard, not your accent.",
    live: true,
    extraPractice: true,
  },
  READ_THEN_SPEAK: {
    taskType: "READ_THEN_SPEAK",
    slug: "read-then-speak",
    label: "Read, Then Speak",
    skill: "SPEAKING",
    scoringMode: "AI",
    feedsSubscores: SKILL_FEEDS.SPEAKING,
    blurb:
      "Read a question about your life or your opinion, use 20 seconds to plan with the bullet points, then speak for up to 90 seconds. The question stays on screen while you speak.",
    live: true,
  },
  // EXTRA PRACTICE (RR-419 DET-12): not part of the 2026 test.
  LISTEN_THEN_SPEAK: {
    taskType: "LISTEN_THEN_SPEAK",
    slug: "listen-then-speak",
    label: "Listen, Then Speak",
    skill: "SPEAKING",
    scoringMode: "AI",
    feedsSubscores: SKILL_FEEDS.SPEAKING,
    blurb:
      "Extra practice — not part of the 2026 test. Hear a question (there is no text to read), then answer it aloud. Understanding the question by ear is part of the task.",
    live: true,
    extraPractice: true,
  },
  SPEAKING_SAMPLE: {
    taskType: "SPEAKING_SAMPLE",
    slug: "speaking-sample",
    label: "Speaking Sample",
    skill: "SPEAKING",
    scoringMode: "AI",
    feedsSubscores: SKILL_FEEDS.SPEAKING,
    blurb:
      "30 seconds to read and plan, then up to 3 minutes to speak about an experience or an opinion. In the real test it is scored for Speaking and the schools you send your results to see a video of it.",
    live: true,
  },
  // Staged AND spoken.
  INTERACTIVE_SPEAKING: {
    taskType: "INTERACTIVE_SPEAKING",
    slug: "interactive-speaking",
    label: "Interactive Speaking",
    skill: "SPEAKING",
    scoringMode: "AI",
    feedsSubscores: SKILL_FEEDS.SPEAKING,
    blurb:
      "A short spoken conversation on two topics, 6–8 questions in all. You hear each question once and have 35 seconds to answer, and later questions get harder or easier depending on how you are doing.",
    live: true,
  },
  SPEAK_ABOUT_THE_PHOTO: {
    taskType: "SPEAK_ABOUT_THE_PHOTO",
    slug: "speak-about-the-photo",
    label: "Speak About the Photo",
    skill: "SPEAKING",
    scoringMode: "AI",
    feedsSubscores: SKILL_FEEDS.SPEAKING,
    blurb:
      "Look at a photo for 20 seconds, then describe it aloud for up to 90 seconds, as if to someone who cannot see it. You get one recording.",
    live: true,
  },
};

export const TASK_ORDER: DetTaskType[] = [
  "READ_AND_SELECT",
  "READ_AND_COMPLETE",
  "INTERACTIVE_READING",
  "FILL_IN_THE_BLANKS",
  "LISTEN_AND_TYPE",
  "INTERACTIVE_LISTENING",
  "WRITE_ABOUT_THE_PHOTO",
  "INTERACTIVE_WRITING",
  "WRITING_SAMPLE",
  "READ_ALOUD",
  "READ_THEN_SPEAK",
  "LISTEN_THEN_SPEAK",
  "SPEAKING_SAMPLE",
  "INTERACTIVE_SPEAKING",
  "SPEAK_ABOUT_THE_PHOTO",
];

export function taskBySlug(slug: string): TaskDef | undefined {
  return Object.values(DET_TASKS).find((t) => t.slug === slug);
}

// ---- Server scoring dispatch (LIVE tasks only) ----

export type TaskRunResult = {
  pointsEarned: number;
  pointsMax: number;
  fraction: number; // 0..1 → fed to fractionToRange
  detail?: unknown; // per-task review data for the result page
  feedback?: unknown; // AI trait feedback (productive tasks)
  telemetry?: { aiModel: string; costCents: number; latencyMs: number };
};

export type TaskHandler = {
  mode: ScoringMode;
  run: (input: {
    payload: unknown;
    response: unknown;
    userId: string;
    /** RR-476: false = no AI rating may be asked for (Interactive Listening without Pro): only the keyed parts are scored. */
    ai?: boolean;
  }) => Promise<TaskRunResult>;
  /**
   * Optional: reconcile what the client just posted with what the server
   * already recorded for this attempt, BEFORE scoring and before persisting.
   *
   * Exists for multi-stage tasks. Interactive Listening records Part A's typed
   * blanks and each turn's choice through /api/det/staged/advance as they happen;
   * the final post carries only the summary. Without this hook the submit route
   * would overwrite those stored answers with whatever the last request
   * contained — so a client could replay the whole task with perfect answers in
   * one request, and the stage locks would protect nothing.
   *
   * A hook rather than a task-type branch in the route: the route still does a
   * single map lookup and never asks what kind of task it is holding.
   */
  prepareResponse?: (input: { stored: unknown; incoming: unknown }) => unknown;
  /**
   * RR-460: the text an AI rating would read, for the real-words floor (src/lib/det/words.ts). Declared by every handler that
   * sends learner TEXT to the AI rater. Under the floor the handler never calls the AI (it returns a "too short" result) and
   * the submit route asks no free-AI door for it, so nothing is spent or reserved.
   */
  aiFloorText?: (response: unknown) => string;
};

/** RR-460: a result under the real-words floor: no AI call, no points for the rated part, no model answers. */
function tooShortRun(text: string, pointsMax: number) {
  return { pointsEarned: 0, pointsMax, fraction: 0, feedback: tooShortFeedback(text) };
}

const textOf = (response: unknown, key: string): string => {
  const v = (response as Record<string, unknown> | null)?.[key];
  return typeof v === "string" ? v : "";
};

export const DET_HANDLERS: Partial<Record<DetTaskType, TaskHandler>> = {
  READ_AND_SELECT: {
    mode: "DETERMINISTIC",
    // RR-419: the run lives on the stored response (each word was marked by the server as it was answered); nothing the final post
    // carries can change it.
    prepareResponse: ({ stored, incoming }) => (readRasRun(stored) ? stored : incoming),
    run: async ({ payload, response }) => {
      const run = readRasRun(response);
      if (run) return scoreRasRun(run);
      const p = readAndSelectPayloadSchema.parse(payload);
      const r = readAndSelectResponseSchema.parse(response);
      return scoreReadAndSelect(p, r);
    },
  },
  READ_AND_COMPLETE: {
    mode: "DETERMINISTIC",
    run: async ({ payload, response }) => {
      const p = readAndCompletePayloadSchema.parse(payload);
      const r = readAndCompleteResponseSchema.parse(response);
      return scoreReadAndComplete(p, r);
    },
  },
  INTERACTIVE_READING: {
    mode: "DETERMINISTIC",
    // RR-419: a six-question set's answers come from what the stage route recorded, never from the final post.
    prepareResponse: ({ stored, incoming }) => (readIRRun(stored) ? stored : incoming),
    run: async ({ payload, response }) => {
      if (isIRv2(payload)) return scoreIRv2(payload, response);
      const p = interactiveReadingPayloadSchema.parse(payload);
      const r = interactiveReadingResponseSchema.parse(response);
      return scoreInteractiveReading(p, r);
    },
  },
  FILL_IN_THE_BLANKS: {
    mode: "DETERMINISTIC",
    run: async ({ payload, response }) => {
      const p = readAndCompletePayloadSchema.parse(payload);
      const r = readAndCompleteResponseSchema.parse(response);
      return scoreReadAndComplete(p, r);
    },
  },
  LISTEN_AND_TYPE: {
    mode: "DETERMINISTIC",
    run: async ({ payload, response }) => {
      const p = listenAndTypePayloadSchema.parse(payload);
      const r = listenAndTypeResponseSchema.parse(response);
      return scoreListenAndType(p, r);
    },
  },
  // The one HYBRID handler. Parts A and B are scored first and locally, so if
  // the rater throws the taker has still lost nothing that was already marked —
  // but the throw is NOT swallowed. A silent fallback to "objective only" would
  // quietly hand back a fraction computed over 9 of 15 points and present it as
  // the task score; the submit route's 500 is the honest outcome.
  INTERACTIVE_LISTENING: {
    mode: "AI",
    // Parts A and B come from the database, not from this request. Only the
    // summary is taken from what the client posted, because Stage C is the one
    // stage that has not been through /api/det/staged/advance yet.
    prepareResponse: ({ stored, incoming }) => {
      const prior = readILAnswers(stored);
      const summary = (incoming as { summary?: unknown } | null)?.summary;
      return {
        filled: prior.filled,
        chosen: prior.chosen,
        summary: typeof summary === "string" ? summary : prior.summary,
        progress: readILProgress(stored),
      };
    },
    aiFloorText: (response) => textOf(response, "summary"),
    run: async ({ payload, response, userId, ai = true }) => {
      const p = interactiveListeningPayloadSchema.parse(payload);
      const r = interactiveListeningResponseSchema.parse(response);
      const objective = scoreInteractiveListeningObjective(p, r);
      // RR-476: free practice. The keyed parts are the score; the summary is shown next to a model one for the learner to check.
      if (!ai) {
        return {
          pointsEarned: objective.pointsEarned,
          pointsMax: objective.pointsMax,
          fraction: objective.pointsMax === 0 ? 0 : objective.pointsEarned / objective.pointsMax,
          detail: objective.detail,
          feedback: SELF_CHECK_FEEDBACK,
        };
      }
      // RR-460: under the real-words floor the summary is not sent to the AI; Parts A and B still count.
      if (belowAiFloor(r.summary)) {
        const short = tooShortRun(r.summary, SUMMARY_POINTS_MAX);
        const pointsMax = objective.pointsMax + short.pointsMax;
        return {
          pointsEarned: objective.pointsEarned,
          pointsMax,
          fraction: pointsMax === 0 ? 0 : objective.pointsEarned / pointsMax,
          detail: objective.detail,
          feedback: short.feedback,
        };
      }
      const summary = await evaluateConversationSummary({
        payload: p,
        summary: r.summary,
        userId,
      });
      const pointsEarned = objective.pointsEarned + summary.pointsEarned;
      const pointsMax = objective.pointsMax + summary.pointsMax;
      return {
        pointsEarned,
        pointsMax,
        fraction: pointsMax === 0 ? 0 : pointsEarned / pointsMax,
        detail: objective.detail,
        feedback: { ...summary.feedback, summaryPoints: { earned: summary.pointsEarned, max: summary.pointsMax } },
        telemetry: summary.telemetry,
      };
    },
  },
  WRITE_ABOUT_THE_PHOTO: {
    mode: "AI",
    aiFloorText: (response) => textOf(response, "text"),
    run: async ({ payload, response, userId }) => {
      const p = writeAboutPhotoPayloadSchema.parse(payload);
      const r = writeAboutPhotoResponseSchema.parse(response);
      if (belowAiFloor(r.text)) return tooShortRun(r.text, 12); // RR-460: no AI under the real-words floor
      const s = await evaluateWriteAboutPhoto({ payload: p, response: r, userId });
      return {
        pointsEarned: s.pointsEarned,
        pointsMax: s.pointsMax,
        fraction: s.fraction,
        feedback: s.feedback,
        telemetry: s.telemetry,
      };
    },
  },
  // Both Writing rubric types share one rater (writing-rater.ts): same four
  // traits, same honesty rules, one place to change them.
  INTERACTIVE_WRITING: {
    mode: "AI",
    // Part 1 comes from the database, not from this request — it was locked by
    // /api/det/staged/advance and must not be revisable by the final post. Part
    // 2 is taken from the post OR from what was saved as it was typed.
    prepareResponse: ({ stored, incoming }) => {
      const prior = readStoredAnswers(stored);
      const posted = (incoming as { text?: Record<string, unknown> } | null)?.text ?? {};
      const part2 = typeof posted.part2 === "string" ? posted.part2 : prior.text.part2;
      return {
        text: { part1: prior.text.part1 ?? "", part2: part2 ?? "" },
        progress: readIWProgress(stored),
      };
    },
    aiFloorText: (response) => {
      const t = (response as { text?: Record<string, unknown> } | null)?.text ?? {};
      return [t.part1, t.part2].filter((x): x is string => typeof x === "string").join("\n");
    },
    run: async ({ payload, response, userId }) => {
      const p = interactiveWritingPayloadSchema.parse(payload);
      const r = interactiveWritingResponseSchema.parse(response);
      const both = `${r.text.part1 ?? ""}\n${r.text.part2 ?? ""}`;
      if (belowAiFloor(both)) return tooShortRun(both, 12); // RR-460: no AI under the real-words floor (both parts together)
      const s = await evaluateWriting({
        feature: "interactive-writing.evaluate",
        pointsMax: 12,
        reference: p.rubric.reference,
        context: `TOPIC: ${p.topic}
REGISTER: ${p.register}
This is a TWO-PART task (5 minutes for Part 1, then 3 minutes for Part 2): Part 2 is a second question on the same topic that asks for an idea the candidate did not write about in Part 1. Both parts are judged together; judge whether Part 2 brings in that new idea rather than repeating Part 1.`,
        sections: iwSections(p, r.text),
        minTotalWords: p.part1.minWords + p.part2.minWords,
        userId,
      });
      return {
        pointsEarned: s.pointsEarned,
        pointsMax: s.pointsMax,
        fraction: s.fraction,
        feedback: s.feedback,
        telemetry: s.telemetry,
      };
    },
  },
  WRITING_SAMPLE: {
    mode: "AI",
    aiFloorText: (response) => textOf(response, "text"),
    run: async ({ payload, response, userId }) => {
      const p = writingSamplePayloadSchema.parse(payload);
      const r = writingSampleResponseSchema.parse(response);
      if (belowAiFloor(r.text)) return tooShortRun(r.text, 12); // RR-460: no AI under the real-words floor
      const s = await evaluateWriting({
        feature: "writing-sample.evaluate",
        pointsMax: 12,
        reference: p.rubric.reference,
        context: `CATEGORY: ${p.category}
TOPIC: ${p.topic}
TIME: 30 seconds to plan, then 5 minutes to write.
Note: in the official DET this sample is scored with the writing criteria and is also sent to the schools the test-taker chooses. This rating is AlmiDET practice feedback only.`,
        sections: [{ label: "RESPONSE", prompt: p.prompt, text: r.text }],
        minTotalWords: WS_MIN_WORDS,
        userId,
      });
      return {
        pointsEarned: s.pointsEarned,
        pointsMax: s.pointsMax,
        fraction: s.fraction,
        feedback: s.feedback,
        telemetry: s.telemetry,
      };
    },
  },
  SPEAK_ABOUT_THE_PHOTO: {
    mode: "AI",
    run: async ({ payload, response, userId }) => {
      const p = speakAboutPhotoPayloadSchema.parse(payload);
      const r = speakAboutPhotoResponseSchema.parse(response);
      const s = await evaluateSpeakAboutPhoto({ payload: p, response: r, userId });
      return {
        pointsEarned: s.pointsEarned,
        pointsMax: s.pointsMax,
        fraction: s.fraction,
        feedback: s.feedback,
        telemetry: s.telemetry,
      };
    },
  },
};
