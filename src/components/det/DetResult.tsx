// Honest results surface. Shows the DET subscores (Listening, Speaking, Reading,
// Writing) as practice-estimate RANGES (never a single invented number), a readiness band
// label, the per-task review, and the standing "practice estimate" disclaimer.
//
// `variant="single"` is a standalone attempt; `variant="step"` is one step
// inside a session (subscore cards + disclaimer are shown once at the session
// aggregate instead). The per-task review components are exported for reuse by
// the session aggregate.

import Link from "next/link";
import type { ReactNode } from "react";
import type { DetAttempt, DetItem, DetTaskType } from "@prisma/client";
import type { DetSkill } from "@/lib/det/types";
import { aggregateSession } from "@/lib/det/session-aggregate";
import { overallReadiness } from "@/lib/det/subscores";
import type { TaskDef } from "@/lib/det/registry";
import { DET_TASKS } from "@/lib/det/registry";
import { SubscoreRanges } from "@/components/det/SubscoreRanges";
import { ModelAnswers } from "@/components/det/ModelAnswers";
import { countWords, hadNoRating, isNoAnswerFeedback, isSelfCheckFeedback, isTooShortFeedback } from "@/lib/det/words";
import {
  readAndSelectPayloadSchema,
  readAndSelectResponseSchema,
  scoreReadAndSelect,
} from "@/lib/det/tasks/read-and-select";
import {
  readAndCompletePayloadSchema,
  readAndCompleteResponseSchema,
  scoreReadAndComplete,
} from "@/lib/det/tasks/read-and-complete";
import {
  interactiveReadingPayloadSchema,
  interactiveReadingResponseSchema,
  scoreInteractiveReading,
} from "@/lib/det/tasks/interactive-reading";
import {
  listenAndTypePayloadSchema,
  listenAndTypeResponseSchema,
  scoreListenAndType,
} from "@/lib/det/tasks/listen-and-type";
import {
  interactiveListeningPayloadSchema,
  interactiveListeningResponseSchema,
  scoreInteractiveListeningObjective,
} from "@/lib/det/tasks/interactive-listening";
import {
  interactiveWritingPayloadSchema,
  interactiveWritingResponseSchema,
  iwSections,
} from "@/lib/det/tasks/interactive-writing";
import {
  writingSamplePayloadSchema,
  writingSampleResponseSchema,
  WRITING_SAMPLE_NOTE,
} from "@/lib/det/tasks/writing-sample";
import { type WritingFeedback } from "@/lib/det/tasks/writing-rater";
import { criteriaRows, WRITING_TRAIT_NAMES } from "@/lib/det/criteria";
import {
  interactiveSpeakingPayloadSchema,
  isTranscripts,
} from "@/lib/det/tasks/interactive-speaking";
import { readStoredAnswers } from "@/lib/det/staged";
import { SKILL_SUBSCORE } from "@/lib/det/types";
import { SKILL_STYLE } from "@/lib/det/skill-style";
import { Icon, SkillIcon } from "@/lively/icons";
import { ProgressRing } from "@/lively/ProgressRing";
import { readRasRun, scoreRasRun } from "@/lib/det/tasks/read-and-select-run";
import { irV2PayloadSchema, isIRv2, scoreIRv2 } from "@/lib/det/tasks/interactive-reading-v2";
import {
  readThenSpeakPayloadSchema,
  listenThenSpeakPayloadSchema,
  speakingSamplePayloadSchema,
  SPEAKING_SAMPLE_NOTE,
} from "@/lib/det/tasks/spoken-rubric";
import {
  SPEAKING_TRANSCRIPT_NOTE,
  type SpeakingFeedback,
} from "@/lib/det/tasks/speaking-rater";
import {
  readAloudPayloadSchema,
  readAloudResponseSchema,
  scoreReadAloud,
} from "@/lib/det/tasks/read-aloud";
import type {
  WriteAboutPhotoFeedback,
  TraitFeedback as TraitFeedbackShape,
} from "@/lib/det/tasks/write-about-the-photo";
import type { SpeakAboutPhotoFeedback } from "@/lib/det/tasks/speak-about-the-photo";


// RR-419: the six-question review: each blank, then each question, with the part credit a highlight earned.
function InteractiveReadingV2Review({ item, attempt }: { item: DetItem; attempt: DetAttempt }) {
  const { detail } = scoreIRv2(item.payload, attempt.response);
  const reasons = irV2PayloadSchema.safeParse(item.payload).data?.reasons ?? {};
  const why = (kind: string) => (kind === "COMPLETE_THE_PASSAGE" ? reasons.passage : kind === "IDENTIFY_THE_IDEA" ? reasons.idea : kind === "TITLE_THE_PASSAGE" ? reasons.title : undefined);
  const cls = (ok: boolean) => `rounded-lg border px-3 py-2 text-sm ${ok ? "border-almi-teal/40 bg-almi-teal/5" : "border-almi-coral/40 bg-almi-coral/5"}`;
  return (
    <div className="space-y-3">
      <p className="text-xs font-bold uppercase tracking-wider text-almi-teal">1 · Complete the Sentences</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {detail.blanks.map((b, i) => (
          <div key={b.id} className={cls(b.ok)}>
            <p className="font-medium text-almi-ink">{i + 1}. {b.correct}</p>
            {!b.ok && <p className="text-xs text-almi-text-muted">you chose {b.chosen ? `"${b.chosen}"` : "nothing"}</p>}
          </div>
        ))}
      </div>
      {reasons.blanks && <p className="text-xs text-almi-text-muted">Why: {reasons.blanks}</p>}
      {detail.questions.map((q, i) => (
        <div key={i} className={cls(q.credit >= 1)}>
          <p className="text-xs font-bold uppercase tracking-wider text-almi-text-muted">
            {i + 2} · {q.kind === "HIGHLIGHT_THE_ANSWER" ? "Highlight the Answer" : q.label}
            {q.kind === "HIGHLIGHT_THE_ANSWER" ? ` · ${Math.round(q.credit * 100)}% credit` : ""}
          </p>
          {q.kind === "HIGHLIGHT_THE_ANSWER" && <p className="mt-1 text-almi-ink">{q.label}</p>}
          <p className="mt-1 text-xs text-almi-text-muted">
            Answer: <span className="font-medium text-almi-ink">{q.correct}</span>
            {q.credit < 1 && <> · yours: {q.chosen ? `"${q.chosen}"` : "nothing"}</>}
          </p>
          {why(q.kind) && <p className="mt-1 text-xs text-almi-text-muted">Why: {why(q.kind)}</p>}
        </div>
      ))}
    </div>
  );
}

function ReadAndSelectReview({ item, attempt }: { item: DetItem; attempt: DetAttempt }) {
  const run = readRasRun(attempt.response);
  if (run) {
    const { detail } = scoreRasRun(run);
    return (
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {detail.words.map((w, i) => (
          <div key={i} className={`rounded-lg border px-3 py-2 text-sm ${w.correct ? "border-almi-teal/40 bg-almi-teal/5" : "border-almi-coral/40 bg-almi-coral/5"}`}>
            <div className="flex items-center justify-between">
              <span className="font-medium text-almi-ink">{w.text}</span>
              <span aria-hidden>{w.correct ? "✓" : "✗"}</span>
            </div>
            <p className="text-xs text-almi-text-muted">
              {w.real ? "Real word" : "Not a word"} · band {w.band} · {w.late || w.said === "none" ? "no answer in 5 s" : `you said ${w.said === "yes" ? "Yes" : "No"}`}
            </p>
          </div>
        ))}
      </div>
    );
  }
  const payload = readAndSelectPayloadSchema.safeParse(item.payload);
  const response = readAndSelectResponseSchema.safeParse(attempt.response);
  if (!payload.success || !response.success) return null;
  const { detail } = scoreReadAndSelect(payload.data, response.data);
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {detail.words.map((w) => (
        <div
          key={w.id}
          className={`rounded-lg border px-3 py-2 text-sm ${
            w.correct ? "border-almi-teal/40 bg-almi-teal/5" : "border-almi-coral/40 bg-almi-coral/5"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-medium text-almi-ink">{w.text}</span>
            <span aria-hidden>{w.correct ? "✓" : "✗"}</span>
          </div>
          <p className="text-xs text-almi-text-muted">
            {w.real ? "Real word" : "Not a word"}
            {w.picked !== w.real && (w.real ? " · you missed it" : " · you marked it")}
          </p>
        </div>
      ))}
    </div>
  );
}

function ReadAndCompleteReview({ item, attempt }: { item: DetItem; attempt: DetAttempt }) {
  const payload = readAndCompletePayloadSchema.safeParse(item.payload);
  const response = readAndCompleteResponseSchema.safeParse(attempt.response);
  if (!payload.success || !response.success) return null;
  const { detail } = scoreReadAndComplete(payload.data, response.data);
  return (
    <div className="space-y-2">
      {detail.blanks.map((b) => (
        <div
          key={b.id}
          className={`rounded-lg border px-3 py-2 text-sm ${
            b.correct ? "border-almi-teal/40 bg-almi-teal/5" : "border-almi-coral/40 bg-almi-coral/5"
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <span className="font-medium text-almi-ink">
              {b.visiblePrefix}
              <span className="text-almi-teal">{b.missingLetters}</span>
            </span>
            <span aria-hidden>{b.correct ? "✓" : "✗"}</span>
          </div>
          {!b.correct && (
            <p className="text-xs text-almi-text-muted">
              You typed{" "}
              {b.typed.trim() ? (
                <span className="font-medium">
                  {b.visiblePrefix}
                  {b.typed}
                </span>
              ) : (
                "nothing"
              )}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

function InteractiveReadingReview({ item, attempt }: { item: DetItem; attempt: DetAttempt }) {
  if (isIRv2(item.payload)) return <InteractiveReadingV2Review item={item} attempt={attempt} />;
  const payload = interactiveReadingPayloadSchema.safeParse(item.payload);
  const response = interactiveReadingResponseSchema.safeParse(attempt.response);
  if (!payload.success || !response.success) return null;
  const { detail } = scoreInteractiveReading(payload.data, response.data);
  return (
    <div className="space-y-3">
      {detail.questions.map((q, i) => (
        <div
          key={q.id}
          className={`rounded-lg border px-3 py-2 text-sm ${
            q.correct ? "border-almi-teal/40 bg-almi-teal/5" : "border-almi-coral/40 bg-almi-coral/5"
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <p className="font-medium text-almi-ink">
              {i + 1}. {q.stem}
            </p>
            <span aria-hidden>{q.correct ? "✓" : "✗"}</span>
          </div>
          {!q.correct && (
            <p className="mt-1 text-xs text-almi-text-muted">
              You chose {q.chosenText ? `"${q.chosenText}"` : "nothing"} · answer:{" "}
              <span className="font-medium text-almi-ink">{q.expectedText}</span>
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

function ListenAndTypeReview({ item, attempt }: { item: DetItem; attempt: DetAttempt }) {
  const payload = listenAndTypePayloadSchema.safeParse(item.payload);
  const response = listenAndTypeResponseSchema.safeParse(attempt.response);
  if (!payload.success || !response.success) return null;
  const { detail } = scoreListenAndType(payload.data, response.data);
  return (
    <div className="space-y-3 text-sm">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-almi-teal">The sentence</p>
        <p className="mt-1 text-almi-ink">{detail.sentence}</p>
      </div>
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-almi-text-muted">What you typed</p>
        <p className="mt-1 text-almi-text">{detail.typed || "(nothing)"}</p>
      </div>
      <p className="text-xs text-almi-text-muted">
        Closeness {detail.closeness ?? 0}% (spelling and punctuation count) · {detail.matched} of {detail.total} words exactly right, in order.
      </p>
    </div>
  );
}

// Read Aloud shows WHAT WAS HEARD against what was on screen. It deliberately
// does not phrase this as a pronunciation verdict: the score is a word match on
// a machine transcript, and presenting that as an accent judgement would claim a
// measurement we do not make.
function ReadAloudReview({ item, attempt }: { item: DetItem; attempt: DetAttempt }) {
  const payload = readAloudPayloadSchema.safeParse(item.payload);
  const response = readAloudResponseSchema.safeParse(attempt.response);
  if (!payload.success || !response.success) return null;
  const { detail } = scoreReadAloud(payload.data, response.data);
  return (
    <div className="space-y-3 text-sm">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-almi-teal">The sentence</p>
        <p className="mt-1 text-almi-ink">{detail.target}</p>
      </div>
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-almi-text-muted">
          What we heard
        </p>
        <p className="mt-1 text-almi-text">{detail.transcript.trim() || "(nothing)"}</p>
      </div>
      {detail.missed.length > 0 && (
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-almi-accent-deep">
            Words not picked up
          </p>
          <p className="mt-1 text-almi-text">{detail.missed.join(", ")}</p>
        </div>
      )}
      <p className="text-xs text-almi-text-muted">
        {detail.matched} of {detail.total} words matched, in order. This checks which words came
        through the transcript — it is not a rating of your accent.
      </p>
    </div>
  );
}

// The three rubric-based speaking types review identically: the task as the
// taker received it, the transcript, and the four-trait read.
//
// THE TRANSCRIPT NOTE IS SHOWN HERE TOO, not just during the attempt. This is
// the screen where a number appears next to the word "Speaking", and it is the
// moment a learner is most likely to read it as a verdict on their accent. The
// rater never heard the audio; the review says so.
function SpokenRubricReview({
  taskLabel,
  task,
  attempt,
  extraNote,
}: {
  taskLabel: string;
  task: string | null;
  attempt: DetAttempt;
  extraNote?: string;
}) {
  const fb = attempt.feedback as SpeakingFeedback | null;
  const transcript = (attempt.response as { transcript?: string } | null)?.transcript ?? "";
  return (
    <div className="space-y-4">
      {extraNote && (
        <p className="rounded-lg border border-almi-bg-peach bg-almi-bg-peach/40 px-3 py-2 text-xs text-almi-text">
          {extraNote}
        </p>
      )}
      {task && (
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-almi-teal">{taskLabel}</p>
          <p className="mt-1 text-sm text-almi-text">{task}</p>
        </div>
      )}
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-almi-text-muted">
          Transcript of what you said
        </p>
        <p className="mt-1 text-sm text-almi-text">{transcript.trim() || "(nothing transcribed)"}</p>
      </div>
      {fb && <TraitFeedback skill="SPEAKING" fb={fb} />}
      <p className="text-xs text-almi-text-muted">{SPEAKING_TRANSCRIPT_NOTE}</p>
    </div>
  );
}

// Interactive Listening is the one HYBRID review: Parts A and B are re-scored
// here from payload + response (deterministic, so re-deriving them costs
// nothing and cannot disagree with what was stored), while Part C's trait read
// comes from attempt.feedback because it was produced by the rater at submit
// time and is not reproducible client-side.
function InteractiveListeningReview({ item, attempt }: { item: DetItem; attempt: DetAttempt }) {
  const payload = interactiveListeningPayloadSchema.safeParse(item.payload);
  const response = interactiveListeningResponseSchema.safeParse(attempt.response);
  if (!payload.success || !response.success) return null;
  const { detail } = scoreInteractiveListeningObjective(payload.data, response.data);
  const fb = attempt.feedback as TraitFeedbackShape | null;
  const selfCheck = isSelfCheckFeedback(attempt.feedback);

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-almi-teal">
          {detail.blanks.some((b) => b.sentence) ? "Listen and Complete · your answers (the idea counts, not the spelling)" : "Part 1 · the gaps you typed"}
        </p>
        <div className={`mt-2 grid gap-2 ${detail.blanks.some((b) => b.sentence) ? "grid-cols-1" : "grid-cols-2 sm:grid-cols-4"}`}>
          {detail.blanks.map((b) => (
            <div
              key={b.id}
              className={`rounded-lg border px-3 py-2 text-sm ${
                b.correct
                  ? "border-almi-teal/40 bg-almi-teal/5"
                  : "border-almi-coral/40 bg-almi-coral/5"
              }`}
            >
              {b.sentence && <p className="text-xs text-almi-text-muted">{b.sentence}</p>}
              <p className="font-medium text-almi-ink">{b.sentence ? `A right answer: ${b.missing}` : b.missing}</p>
              {!b.correct && (
                <p className="text-xs text-almi-text-muted">
                  you typed {b.typed.trim() ? `"${b.typed}"` : "nothing"}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-almi-teal">Part 2 · your replies, turn by turn</p>
        <div className="mt-2 space-y-2">
          {detail.turns.map((t) => (
            <div
              key={t.index}
              className={`rounded-lg border px-3 py-2 text-sm ${
                t.correct
                  ? "border-almi-teal/40 bg-almi-teal/5"
                  : "border-almi-coral/40 bg-almi-coral/5"
              }`}
            >
              <p className="text-xs text-almi-text-muted">
                {t.opener ? "Opening the conversation" : t.line}
              </p>
              <p className="mt-1 text-almi-ink">{t.chosenText || "(no reply chosen)"}</p>
              {!t.correct && (
                <p className="mt-1 text-xs text-almi-text-muted">
                  Best reply: <span className="text-almi-ink">{t.correctText}</span>
                </p>
              )}
              {payload.data.turns[t.index]?.reason && <p className="mt-1 text-xs text-almi-text-muted">Why: {payload.data.turns[t.index].reason}</p>}
            </div>
          ))}
        </div>
      </div>

      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-almi-teal">Part 3 · your summary</p>
        <p className="mt-2 rounded-lg border border-almi-bg-peach bg-almi-paper px-3 py-2 text-sm text-almi-text">
          {response.data.summary.trim() || "(nothing written)"}
        </p>

        {/* The key points are the rater's checklist. Shown only HERE, after
            scoring — during the attempt they are withheld, because knowing what
            the summary must cover is knowing what to listen for. */}
        <p className="mt-3 text-xs font-bold uppercase tracking-wider text-almi-text-muted">
          What a full summary covers
        </p>
        <ul className="mt-1 space-y-1 text-sm text-almi-text">
          {payload.data.summarize.keyPoints.map((k, i) => (
            <li key={i} className="flex gap-2">
              <span aria-hidden className="text-almi-teal">
                ·
              </span>
              {k}
            </li>
          ))}
        </ul>

        <p className="mt-3 text-xs font-bold uppercase tracking-wider text-almi-text-muted">A model summary</p>
        <p className="mt-1 text-sm text-almi-text">{payload.data.summarize.reference}</p>

        {selfCheck ? (
          <p className="mt-4 rounded-lg border border-almi-bg-peach bg-almi-bg-peach/40 px-3 py-2 text-sm text-almi-text">
            Your score here is for Parts 1 and 2. Check your summary against the points above; AI feedback on it is part of Pro.
          </p>
        ) : fb ? (
          <div className="mt-4">
            <TraitFeedback skill="WRITING" fb={fb} />
          </div>
        ) : null}
      </div>
    </div>
  );
}

// Both rubric-based Writing types review the same way: the prompts the taker
// answered, what they wrote against each, and the four-trait read. The rubric
// REFERENCE is deliberately not shown even here — it is the rater's target, and
// printing it teaches the answer to the next attempt rather than the skill.
function WritingRubricReview({
  sections,
  traits,
  attempt,
}: {
  sections: { label: string; prompt: string; text: string; minWords?: number }[];
  traits: string[];
  attempt: DetAttempt;
}) {
  const fb = attempt.feedback as WritingFeedback | null;
  const words = (t: string) => countWords(t); // RR-460: a word must contain a letter or a digit
  return (
    <div className="space-y-5">
      {sections.map((s) => (
        <div key={s.label}>
          <p className="text-xs font-bold uppercase tracking-wider text-almi-teal">{s.label}</p>
          <p className="mt-1 text-sm text-almi-text-muted">{s.prompt}</p>
          <p className="mt-2 whitespace-pre-wrap rounded-lg border border-almi-bg-peach bg-almi-paper px-3 py-2 text-sm text-almi-text">
            {s.text.trim() || "(nothing written)"}
          </p>
          <p className="mt-1 text-xs text-almi-text-muted">
            {words(s.text)} word{words(s.text) === 1 ? "" : "s"}
          </p>
        </div>
      ))}

      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-almi-text-muted">
          Marked on
        </p>
        <p className="mt-1 text-sm text-almi-text">{WRITING_TRAIT_NAMES.join(" · ")}</p>
      </div>

      {fb && <TraitFeedback skill="WRITING" fb={fb} />}
    </div>
  );
}

function InteractiveWritingReview({ item, attempt }: { item: DetItem; attempt: DetAttempt }) {
  const payload = interactiveWritingPayloadSchema.safeParse(item.payload);
  const response = interactiveWritingResponseSchema.safeParse(attempt.response);
  if (!payload.success || !response.success) return null;
  return (
    <WritingRubricReview
      sections={iwSections(payload.data, response.data.text)}
      traits={payload.data.rubric.traits}
      attempt={attempt}
    />
  );
}

function WritingSampleReview({ item, attempt }: { item: DetItem; attempt: DetAttempt }) {
  const payload = writingSamplePayloadSchema.safeParse(item.payload);
  const response = writingSampleResponseSchema.safeParse(attempt.response);
  if (!payload.success || !response.success) return null;
  return (
    <div className="space-y-4">
      <p className="rounded-lg border border-almi-bg-peach bg-almi-bg-peach/40 px-3 py-2 text-xs text-almi-text">
        {WRITING_SAMPLE_NOTE}
      </p>
      <WritingRubricReview
        sections={[
          {
            label: "YOUR SAMPLE",
            prompt: payload.data.prompt,
            text: response.data.text,
          },
        ]}
        traits={payload.data.rubric.traits}
        attempt={attempt}
      />
    </div>
  );
}

function WritePhotoReview({ attempt }: { attempt: DetAttempt }) {
  const fb = attempt.feedback as WriteAboutPhotoFeedback | null;
  if (!fb) return null;
  return <TraitFeedback skill="WRITING" fb={fb} />;
}

function SpeakPhotoReview({ attempt }: { attempt: DetAttempt }) {
  const fb = attempt.feedback as SpeakAboutPhotoFeedback | null;
  if (!fb) return null;
  const transcript = (attempt.response as { transcript?: string } | null)?.transcript;
  return (
    <div className="space-y-4">
      <TraitFeedback skill="SPEAKING" fb={fb} />
      {transcript && (
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-almi-text-muted">
            Transcript (estimated, not acoustic)
          </p>
          <p className="mt-1 text-sm text-almi-text">{transcript}</p>
        </div>
      )}
    </div>
  );
}

/** RR-460: the honest line for an attempt that got no AI rating (too short, or a mock section that closed with nothing saved). */
function NoRatingNote({ fb }: { fb: unknown }) {
  return (
    <p className="rounded-lg border border-almi-bg-peach bg-almi-bg-peach/40 px-3 py-2 text-sm text-almi-text">
      {isTooShortFeedback(fb)
        ? `This answer had ${fb.words} real word${fb.words === 1 ? "" : "s"}. AI feedback starts at ${fb.min}, so it was not rated and no model answers are shown.`
        : "Time ran out for this section with no answer saved, so there is nothing to rate."}
    </p>
  );
}

// RR-419 (DET-10): one renderer for every rated answer. The rows are the official criteria (src/lib/det/criteria.ts); feedback stored
// before RR-419 keeps the trait names it was actually rated with.
function TraitFeedback({
  skill,
  fb,
}: {
  skill: "WRITING" | "SPEAKING";
  fb: { strengths: string[]; improvements: string[]; overallComment: string };
}) {
  // RR-460: under the real-words floor no AI was called, so there is no rating to show.
  if (isTooShortFeedback(fb)) return <NoRatingNote fb={fb} />;
  const rows = criteriaRows(fb as unknown as Record<string, unknown>, skill);
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {rows.map((r) => (
          <div key={r.label} className="rounded-lg border border-almi-bg-peach bg-almi-paper px-3 py-2">
            <p className="text-xs text-almi-text-muted">{r.label}</p>
            {r.level ? (
              <p className="text-sm font-semibold capitalize text-almi-ink">{r.level}</p>
            ) : (
              <p className="text-xs text-almi-text-muted">Not rated</p>
            )}
            {r.note && <p className="mt-0.5 text-[11px] leading-snug text-almi-text-muted">{r.note}</p>}
          </div>
        ))}
      </div>
      <p className="text-sm text-almi-text">{fb.overallComment}</p>
      {fb.strengths.length > 0 && (
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-almi-teal">What worked</p>
          <ul className="mt-1 space-y-1 text-sm text-almi-text">
            {fb.strengths.map((s, i) => (
              <li key={i} className="flex gap-2">
                <span aria-hidden className="text-almi-teal">✓</span>
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}
      {fb.improvements.length > 0 && (
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-almi-accent-deep">
            Improvement opportunities
          </p>
          <ul className="mt-1 space-y-1 text-sm text-almi-text">
            {fb.improvements.map((s, i) => (
              <li key={i} className="flex gap-2">
                <span aria-hidden className="text-almi-accent-deep">→</span>
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// EXHAUSTIVE by type, not by switch-with-default. The old `default: return null`
// meant a newly added task type rendered a BLANK review pane after scoring —
// silent, and only visible to someone who happened to finish that task. A total
// Record makes the compiler demand a reviewer for every DetTaskType, the same
// way client-payload.ts demands a projector.
const REVIEWERS: Record<
  DetTaskType,
  (a: { item: DetItem; attempt: DetAttempt }) => ReactNode
> = {
  READ_AND_SELECT: ({ item, attempt }) => <ReadAndSelectReview item={item} attempt={attempt} />,
  READ_AND_COMPLETE: ({ item, attempt }) => <ReadAndCompleteReview item={item} attempt={attempt} />,
  FILL_IN_THE_BLANKS: ({ item, attempt }) => <ReadAndCompleteReview item={item} attempt={attempt} />,
  INTERACTIVE_READING: ({ item, attempt }) => <InteractiveReadingReview item={item} attempt={attempt} />,
  LISTEN_AND_TYPE: ({ item, attempt }) => <ListenAndTypeReview item={item} attempt={attempt} />,
  INTERACTIVE_LISTENING: ({ item, attempt }) => (
    <InteractiveListeningReview item={item} attempt={attempt} />
  ),
  WRITE_ABOUT_THE_PHOTO: ({ attempt }) => <WritePhotoReview attempt={attempt} />,
  INTERACTIVE_WRITING: ({ item, attempt }) => (
    <InteractiveWritingReview item={item} attempt={attempt} />
  ),
  WRITING_SAMPLE: ({ item, attempt }) => <WritingSampleReview item={item} attempt={attempt} />,
  READ_ALOUD: ({ item, attempt }) => <ReadAloudReview item={item} attempt={attempt} />,
  READ_THEN_SPEAK: ({ item, attempt }) => {
    const p = readThenSpeakPayloadSchema.safeParse(item.payload);
    return (
      <SpokenRubricReview
        taskLabel="The prompt"
        task={p.success ? p.data.prompt : null}
        attempt={attempt}
      />
    );
  },
  // The question is shown HERE for the first time — during the attempt it was
  // audio only, and after scoring there is nothing left to protect.
  LISTEN_THEN_SPEAK: ({ item, attempt }) => {
    const p = listenThenSpeakPayloadSchema.safeParse(item.payload);
    return (
      <SpokenRubricReview
        taskLabel="The question you heard"
        task={p.success ? p.data.question : null}
        attempt={attempt}
      />
    );
  },
  SPEAKING_SAMPLE: ({ item, attempt }) => {
    const p = speakingSamplePayloadSchema.safeParse(item.payload);
    return (
      <SpokenRubricReview
        taskLabel="The prompt"
        task={p.success ? p.data.prompt : null}
        attempt={attempt}
        extraNote={SPEAKING_SAMPLE_NOTE}
      />
    );
  },
  // The questions are shown HERE for the first time — during the interview they
  // were audio only, and after scoring there is nothing left to protect.
  INTERACTIVE_SPEAKING: ({ item, attempt }) => {
    const p = interactiveSpeakingPayloadSchema.safeParse(item.payload);
    if (!p.success) return null;
    const turns = isTranscripts(p.data, readStoredAnswers(attempt.response).text, attempt.response);
    const fb = attempt.feedback as SpeakingFeedback | null;
    return (
      <div className="space-y-4">
        {turns.map((t, i) => (
          <div key={i}>
            <p className="text-xs font-bold uppercase tracking-wider text-almi-teal">
              {t.topic} · Question {i + 1} (heard)
              {t.path ? ` · ${t.path === "harder" ? "harder" : "easier"} follow-up` : ""}
            </p>
            <p className="mt-1 text-sm text-almi-text-muted">{t.question}</p>
            <p className="mt-1 text-sm text-almi-text">
              {t.transcript.trim() || "(nothing transcribed)"}
            </p>
          </div>
        ))}
        {fb && <TraitFeedback skill="SPEAKING" fb={fb} />}
        <p className="text-xs text-almi-text-muted">{SPEAKING_TRANSCRIPT_NOTE}</p>
      </div>
    );
  },
  SPEAK_ABOUT_THE_PHOTO: ({ attempt }) => <SpeakPhotoReview attempt={attempt} />,
};

export function TaskReview({ item, attempt }: { item: DetItem; attempt: DetAttempt }) {
  const render = REVIEWERS[attempt.taskType];
  return (
    <>
      {/* RR-460: a mock section closed with nothing saved has no answer to review */}
      {isNoAnswerFeedback(attempt.feedback) ? <NoRatingNote fb={attempt.feedback} /> : render({ item, attempt })}
      {/* RR-460: model answers only after the learner's own answer reached the real-words floor and was rated (RR-476: in the mock's report too) */}
      {!hadNoRating(attempt.feedback) && <ModelAnswers taskType={attempt.taskType} title={item.title} itemId={item.id} />}
    </>
  );
}

export function DetResult({
  def,
  item,
  attempt,
  variant = "single",
  next,
}: {
  def: TaskDef;
  item: DetItem;
  attempt: DetAttempt;
  variant?: "single" | "step";
  /** RR-476: what comes after the result (the free pages have their own next step) */
  next?: ReactNode;
}) {
  // RR-419: derived from this attempt's task type and points, never from the
  // stored subscoreEstimate JSON (older rows carry retired subscore keys).
  const { estimate } = aggregateSession([attempt]);
  const readiness = overallReadiness(estimate);
  const skillKey = SKILL_SUBSCORE[def.skill];

  return (
    <div className="space-y-8">
      {/* RR-421: a banner in the skill's colour, with its big icon and the real points as a ring */}
      <header className={`relative overflow-hidden rounded-[1.75rem] ${SKILL_STYLE[skillKey].bg} px-6 py-7 sm:px-8`}>
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="flex min-w-0 items-center gap-4">
            <span className="rounded-full bg-white p-2 shadow-md"><SkillIcon skill={skillKey} color={`var(--lv-skill-${skillKey})`} size={60} /></span>
            <div className="min-w-0">
              <p className={`lv-eyebrow ${SKILL_STYLE[skillKey].ink}`}>{def.label} · practice result</p>
              <h1 className={`lv-h2 mt-1 ${SKILL_STYLE[skillKey].ink}`}>{variant === "step" ? "This question" : "Your practice estimate"}</h1>
              {variant === "single" && readiness && (
                <span className="lv-chip mt-2 bg-white text-almi-ink">{readiness}</span>
              )}
            </div>
          </div>
          <div className="rounded-2xl bg-white/85 px-4 py-3 text-almi-ink">
            <ProgressRing value={attempt.pointsEarned} max={attempt.pointsMax} label="Practice points" sub="for this task" size={92} color={`var(--lv-skill-${skillKey})`} />
          </div>
        </div>
      </header>

      {variant === "single" && (
        <section>
          <h2 className="text-sm font-bold uppercase tracking-wider text-almi-text-muted">
            Subscore estimate (10–160 scale)
          </h2>
          <div className="mt-3">
            <SubscoreRanges estimate={estimate} />
          </div>
        </section>
      )}

      <section className="lv-card p-6">
        <h2 className="lv-h3 lv-ink">Review</h2>
        <div className="mt-3">
          <TaskReview item={item} attempt={attempt} />
        </div>
      </section>

      {variant === "single" && (
        <>
          <p className="rounded-xl border border-almi-bg-peach bg-almi-paper px-4 py-3 text-xs text-almi-text-muted">
            This is a practice estimate to guide your prep — not an official Duolingo English Test
            result. We show a range, not a single number, because honest prep means showing the
            uncertainty. Your real score comes only from an official test.
          </p>
          {next ?? (
            <Link href={`/practice/${def.slug}`} className="lv-btn lv-btn-primary">
              Practice again <Icon.Arrow size={20} />
            </Link>
          )}
        </>
      )}
    </div>
  );
}
