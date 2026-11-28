// INTERACTIVE SPEAKING — a fixed spoken interview, and the one type that uses
// BOTH kernels at once.
//
//   STAGED    (src/lib/det/staged.ts) turn n+1 is released only when turn n has
//             been answered.
//   SPEAKING  (src/lib/det/speaking.ts) each answer is a recording: paid-gated,
//             capped, transcribed once and metered.
//
// WHY PROGRESSIVE HERE. Every question is delivered as AUDIO and its text is
// server-only, so the interview only works if the taker meets the questions one
// at a time. Releasing all four clips up front would let someone listen ahead,
// plan four answers, and record them in order — which is a different task, and
// nothing in the resulting recordings would show it had happened. It is the same
// argument as Interactive Listening's turns, one skill over.
//
// COST IS BOUNDED BY THE CONTENT, NOT BY A LIMIT. The turns are pre-authored, so
// no question is generated at runtime. One interview is ONE attempt against
// SPEAKING_DAILY_CAP and costs four transcriptions plus ONE holistic rating —
// rating each turn separately would quadruple the rater spend for a worse read,
// because what this type measures is how someone sustains an exchange.
//
// SERVER-ONLY: every `turns[].question`, and `rubric.reference`. The first is not
// an answer key — it is the listening half of each turn, exactly like Listen Then
// Speak's question.
//
// DELIBERATELY FREE OF AI IMPORTS: client-payload.ts imports this, and the gates
// run client-payload.ts with no database and no network.

import { z } from "zod";
import {
  readStageProgress,
  readStoredAnswers,
  type StageAdvance,
  type StageProgress,
} from "@/lib/det/staged";

// ---------------------------------------------------------------- schema ----

const legacySchema = z.object({
  topic: z.string().min(1),
  register: z.string().min(1),
  turns: z
    .array(
      z.object({
        /** SERVER-ONLY. Spoken to the taker; never printed. */
        question: z.string().min(1),
        maxSeconds: z.number().int().positive(),
      }),
    )
    .min(2),
  rubric: z.object({
    traits: z.array(z.string().min(1)).min(1),
    reference: z.string().min(1),
  }),
});

/** RR-419 (DET-07) · the official 2026 shape: ONE set = TWO topics, each 3-4 questions (6-8 in all), 35 s per answer, heard once.
 *  Questions 3 and 4 of each topic have a harder and an easier version; which one the taker hears depends on how the topic's first
 *  two answers went (isPath, below). Every question is SERVER-ONLY text, spoken from a pre-rendered clip. */
const pathQ = z.object({ harder: z.string().min(1), easier: z.string().min(1) });
const topicSchema = z.object({
  topic: z.string().min(1),
  q1: z.string().min(1),
  q2: z.string().min(1),
  q3: pathQ,
  q4: pathQ.optional(),
});
const v2Schema = z.object({
  version: z.literal(2),
  title: z.string().min(1),
  register: z.string().min(1),
  maxSeconds: z.number().int().positive(),
  topics: z.array(topicSchema).length(2),
  rubric: z.object({
    traits: z.array(z.string().min(1)).min(1),
    reference: z.string().min(1),
  }),
});

export const interactiveSpeakingV2Schema = v2Schema;
export const interactiveSpeakingPayloadSchema = z.union([v2Schema, legacySchema]);

export type ISPayload = z.infer<typeof interactiveSpeakingPayloadSchema>;
export type ISPayloadV2 = z.infer<typeof v2Schema>;
export const isV2 = (p: ISPayload): p is ISPayloadV2 => "version" in p && p.version === 2;

/** Answers are keyed "t0".."tN" in the shared StoredAnswers.text bag. */
export function isTurnKey(index: number): string {
  return `t${index}`;
}

/** DetItemAudio.seg for a LEGACY turn's question clip: the turn index itself. */
export function isTurnSeg(index: number): number {
  return index;
}

/** DetItemAudio.seg for a v2 question: topic*10 + slot. Slots: q1 0, q2 1, q3 harder 2, q3 easier 3, q4 harder 4, q4 easier 5.
 *  Total and injective (topic 0 → 0..5, topic 1 → 10..15). */
export function isV2Seg(topic: number, q: 1 | 2 | 3 | 4, path: "harder" | "easier" | null): number {
  const slot = q === 1 ? 0 : q === 2 ? 1 : q === 3 ? (path === "easier" ? 3 : 2) : path === "easier" ? 5 : 4;
  return topic * 10 + slot;
}

/** Every clip a v2 set needs (both paths), for the audio manifest. */
export function isV2Clips(p: ISPayloadV2): { seg: number; label: string; text: string }[] {
  const out: { seg: number; label: string; text: string }[] = [];
  p.topics.forEach((t, ti) => {
    out.push({ seg: isV2Seg(ti, 1, null), label: `topic-${ti + 1}-q1`, text: t.q1 });
    out.push({ seg: isV2Seg(ti, 2, null), label: `topic-${ti + 1}-q2`, text: t.q2 });
    out.push({ seg: isV2Seg(ti, 3, "harder"), label: `topic-${ti + 1}-q3-harder`, text: t.q3.harder });
    out.push({ seg: isV2Seg(ti, 3, "easier"), label: `topic-${ti + 1}-q3-easier`, text: t.q3.easier });
    if (t.q4) {
      out.push({ seg: isV2Seg(ti, 4, "harder"), label: `topic-${ti + 1}-q4-harder`, text: t.q4.harder });
      out.push({ seg: isV2Seg(ti, 4, "easier"), label: `topic-${ti + 1}-q4-easier`, text: t.q4.easier });
    }
  });
  return out;
}

/**
 * THE ADAPTIVE SIGNAL (DET-07), and why it is this one. The first two answers of a topic have already been transcribed (that happens
 * for every answer anyway), so the cheapest honest signal is already in hand: how much the taker actually said. If the two answers
 * average at least IS_HARDER_WORDS words in their 35 seconds, questions 3-4 take the harder version; otherwise the easier one. No
 * extra call of any kind, and no claim to be Duolingo's adaptive engine: it is a simple, stated rule about answer length.
 */
export const IS_HARDER_WORDS = 35;
const wordCount = (s: string | undefined) => (s ?? "").trim().split(/\s+/).filter(Boolean).length;

export function isPath(firstTwo: [string | undefined, string | undefined]): "harder" | "easier" {
  const avg = (wordCount(firstTwo[0]) + wordCount(firstTwo[1])) / 2;
  return avg >= IS_HARDER_WORDS ? "harder" : "easier";
}

export type ResolvedTurn = { question: string; maxSeconds: number; seg: number; topic: string; path: "harder" | "easier" | null };

/** The turns this taker meets, in order. For v2 the path of questions 3-4 is decided from the topic's first two stored answers; a turn
 *  whose path is not decidable yet (its earlier answers are not stored) is not returned, so the list never runs ahead of the taker. */
export function resolveISTurns(p: ISPayload, text: Record<string, string>): ResolvedTurn[] {
  if (!isV2(p)) return p.turns.map((t, i) => ({ question: t.question, maxSeconds: t.maxSeconds, seg: isTurnSeg(i), topic: p.topic, path: null }));
  const out: ResolvedTurn[] = [];
  let k = 0;
  for (let ti = 0; ti < p.topics.length; ti++) {
    const t = p.topics[ti];
    const base = k;
    out.push({ question: t.q1, maxSeconds: p.maxSeconds, seg: isV2Seg(ti, 1, null), topic: t.topic, path: null });
    out.push({ question: t.q2, maxSeconds: p.maxSeconds, seg: isV2Seg(ti, 2, null), topic: t.topic, path: null });
    k += 2;
    const a1 = text[isTurnKey(base)], a2 = text[isTurnKey(base + 1)];
    if (a1 === undefined || a2 === undefined) return out;
    const path = isPath([a1, a2]);
    out.push({ question: t.q3[path], maxSeconds: p.maxSeconds, seg: isV2Seg(ti, 3, path), topic: t.topic, path });
    k++;
    if (t.q4) {
      out.push({ question: t.q4[path], maxSeconds: p.maxSeconds, seg: isV2Seg(ti, 4, path), topic: t.topic, path });
      k++;
    }
  }
  return out;
}

/** How many questions the whole set has (6-8 for v2). */
export function isTotalTurns(p: ISPayload): number {
  return isV2(p) ? p.topics.reduce((n, t) => n + (t.q4 ? 4 : 3), 0) : p.turns.length;
}

export const isTopicLabel = (p: ISPayload) => (isV2(p) ? p.topics.map((t) => t.topic).join(" and ") : p.topic);

// ------------------------------------------------------------- progress ----

/** stage "turn" while the interview runs, "done" once every turn is answered.
 *  `turn` is the index currently released. */
export const IS_PROGRESS_START: StageProgress = { stage: "turn", turn: 0 };

export function readISProgress(stored: unknown): StageProgress {
  const p = readStageProgress(stored, IS_PROGRESS_START);
  return p.stage === "turn" || p.stage === "done" ? p : IS_PROGRESS_START;
}

// ---------------------------------------------------------- projections ----

export type ISTurnView = {
  index: number;
  total: number;
  /** null until the clip has been rendered. NEVER accompanied by text. */
  audioUrl: string | null;
  maxSeconds: number;
  /** Which of the topics this question belongs to (1-based), and its name. */
  topicNumber: number;
  topicName: string;
};

export type ISView = {
  stage: "turn" | "done";
  topic: string;
  register: string;
  /** The topic names, in order (v2 has two, so the taker knows a second topic is coming). */
  topics: string[];
  /** How many turns are already answered — progress, not content. */
  answered: number;
  /** The ONE turn the taker may act on now. null once the interview is over. */
  current: ISTurnView | null;
  transcriptNote: string;
};

/**
 * The view for the taker's current position.
 *
 * A WHITELIST literal, and note what has no field to live in: the question text.
 * `current` carries an audio URL and a duration. There is no key on this shape
 * that could carry the question, and none that could carry the rubric.
 */
export function projectISView(
  raw: unknown,
  note: string,
  input: { stored?: unknown; audio?: Record<number, string> } = {},
): ISView {
  const parsed = interactiveSpeakingPayloadSchema.safeParse(raw);
  if (!parsed.success) {
    // Fail CLOSED.
    throw new Error(
      `INTERACTIVE_SPEAKING payload does not parse — refusing to project it. ` +
        `${parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`,
    );
  }
  const p = parsed.data;
  const audio = input.audio ?? {};
  const progress = readISProgress(input.stored);
  const { text } = readStoredAnswers(input.stored);
  const total = isTotalTurns(p);
  const turns = resolveISTurns(p, text);
  const answered = turns.filter((_, i) => (text[isTurnKey(i)] ?? "").length > 0).length;

  const done = progress.stage === "done" || progress.turn >= total;
  const t = done ? undefined : turns[progress.turn];
  const topics = isV2(p) ? p.topics.map((x) => x.topic) : [p.topic];

  return {
    stage: done ? "done" : "turn",
    topic: isTopicLabel(p),
    register: p.register,
    topics,
    answered,
    current:
      t === undefined
        ? null
        : {
            index: progress.turn,
            total,
            audioUrl: audio[t.seg] ?? null,
            maxSeconds: t.maxSeconds,
            topicNumber: Math.max(1, topics.indexOf(t.topic) + 1),
            topicName: t.topic,
          },
    transcriptNote: note,
  };
}

// --------------------------------------------------------- state machine ----

/** The step body. Carries the turn index and the TRANSCRIPT the server produced
 *  for that turn — never audio, and never anything the client authored. */
export const isStepSchema = z.object({
  kind: z.literal("turn"),
  index: z.number().int().nonnegative(),
  transcript: z.string(),
});

export type ISStep = z.infer<typeof isStepSchema>;

/**
 * The only place a turn closes.
 *
 * Both rejections are refusals to re-open something already answered: a turn
 * other than the one released, and any turn at all once the interview is over.
 * That is what stops someone re-recording turn 1 after hearing turn 4.
 */
export function advanceIS(
  payload: ISPayload,
  progress: StageProgress,
  step: ISStep,
): StageAdvance {
  if (progress.stage === "done") {
    return { ok: false, error: "This interview is already finished." };
  }
  if (step.index !== progress.turn) {
    return {
      ok: false,
      error: `Question ${progress.turn + 1} is the current one; question ${step.index + 1} is not available.`,
    };
  }
  const total = isTotalTurns(payload);
  const last = step.index + 1 >= total;
  return {
    ok: true,
    progress: last ? { stage: "done", turn: total } : { stage: "turn", turn: step.index + 1 },
    patch: { text: { [isTurnKey(step.index)]: step.transcript } },
  };
}

/** The transcripts in turn order, for the holistic rater and the review screen. */
export function isTranscripts(
  payload: ISPayload,
  text: Record<string, string>,
): { question: string; transcript: string; topic: string; path: "harder" | "easier" | null }[] {
  return resolveISTurns(payload, text).map((t, i) => ({
    question: t.question,
    transcript: text[isTurnKey(i)] ?? "",
    topic: t.topic,
    path: t.path,
  }));
}
