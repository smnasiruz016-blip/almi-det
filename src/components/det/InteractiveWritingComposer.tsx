"use client";

// Interactive Writing composer — two prompts, and the first one is final.
//
//   Part 1   the prompt, a 5-minute countdown, a textarea. Submitting LOCKS it:
//            the textarea goes read-only and the server refuses a second Part 1.
//   Part 2   released only after Part 1 is recorded, with Part 1 shown READ-ONLY
//            beside it — the follow-up asks the taker to mitigate the downside
//            they themselves raised, so they need to see what they said, and
//            must not be able to change it.
//
// THIS COMPONENT DOES NOT HOLD PART 2's PROMPT until Part 1 is submitted. It is
// not hidden with CSS or held back in state — it is absent from props, because
// the projection did not send it. A taker who reads "now argue the other side"
// first writes a Part 1 built to be easy to reverse, and the pair stops
// measuring anything.
//
// No rubric reaches this file: `rubric.reference` is the rater's target in prose
// and the projection never emits it.

import { useRef } from "react";
import { useStagedAttempt, formatClock } from "@/components/det/useStagedAttempt";
import type { IWView, IWPartView } from "@/lib/det/tasks/interactive-writing";
import { AI_FLOOR_HINT, belowAiFloor, countWords } from "@/lib/det/words";
import { useMockTimeUp } from "@/components/det/useMockTimeUp";
import { TimeUpUnderFloor, useInMock } from "@/components/det/TimeUpUnderFloor";
import { timeUpOutcome } from "@/lib/det/time-up";
import { restartOnServer, useCountdown, useDraft, useItemElapsedMs } from "@/components/det/AttemptClock";

export type { IWView };

const CARD = "rounded-2xl border border-almi-bg-peach bg-almi-paper p-6";

export function InteractiveWritingComposer({
  attemptId,
  prompt,
  view: initialView,
}: {
  attemptId: string;
  prompt: string;
  view: IWView;
}) {
  const { view, busy, error, advance, finish } = useStagedAttempt<IWView>(attemptId, initialView);
  const [part1, setPart1] = useDraft(attemptId, "part1", initialView.part1.text);
  const [part2, setPart2] = useDraft(attemptId, "part2", initialView.part2?.text ?? "");
  const itemElapsedMs = useItemElapsedMs();

  const onPart2 = view.part2 !== null;

  // RR-460: in the mock, when the section's time is up, what is written is saved and sent: Part 1 is locked in (the server then
  // closes the section with it), or Part 2 is saved and both parts are submitted.
  useMockTimeUp(async () => {
    if (!view.part1.locked) {
      await advance({ kind: "part", key: "part1", text: part1 });
      return;
    }
    if (view.part2) {
      await advance({ kind: "part", key: "part2", text: part2 });
      await finish({ text: { part2 } });
    }
  });

  return (
    <div className="space-y-6">
      <p className="text-sm text-almi-text">{prompt}</p>

      <p className="text-xs font-bold uppercase tracking-wider text-almi-accent-deep">
        {onPart2 ? "Part 2 of 2" : "Part 1 of 2"} · {view.topic}
        <span className="ml-2 font-normal normal-case text-almi-text-muted">
          {view.register} register
        </span>
      </p>

      <PartPanel
        part={view.part1}
        value={view.part1.locked ? view.part1.text : part1}
        onChange={setPart1}
        busy={busy}
        // The timer only runs while the part is actually open.
        running={!view.part1.locked}
        elapsedMs={itemElapsedMs}
        label="Part 1"
        submitLabel="Lock in Part 1 and continue →"
        onSubmit={() => advance({ kind: "part", key: "part1", text: part1 })}
      />

      {onPart2 && view.part2 && (
        <PartPanel
          part={view.part2}
          value={part2}
          onChange={setPart2}
          busy={busy}
          running
          elapsedMs={view.part2.elapsedMs ?? 0}
          label="Part 2"
          submitLabel="Submit both parts"
          blocked={belowAiFloor(`${view.part1.text}\n${part2}`)}
          // RR-465: at zero under the floor (both parts together) nothing is sent in practice: "Try again" / "Next item".
          floorText={`${view.part1.text}\n${part2}`}
          attemptId={attemptId}
          onSubmit={async () => {
            // Save Part 2 through the same stage route first, so a network
            // failure on submit does not lose what was written; then score.
            await advance({ kind: "part", key: "part2", text: part2 });
            await finish({ text: { part2 } });
          }}
        />
      )}

      {error && <p className="text-sm font-medium text-almi-coral-deep">{error}</p>}
    </div>
  );
}

function PartPanel({
  part,
  value,
  onChange,
  busy,
  running,
  elapsedMs,
  label,
  submitLabel,
  onSubmit,
  blocked,
  floorText,
  attemptId,
}: {
  part: IWPartView;
  value: string;
  onChange: (v: string) => void;
  busy: boolean;
  running: boolean;
  /** RR-476: how long this part has been open on the server (a reload keeps its clock). */
  elapsedMs: number;
  label: string;
  submitLabel: string;
  onSubmit: () => void;
  /** RR-460: the final submit asks for AI feedback, so it waits for the real-words floor (both parts together). */
  blocked?: boolean;
  /** RR-465: the text the AI floor is counted on (the final part only). At zero under it, practice shows TimeUpUnderFloor. */
  floorText?: string;
  attemptId?: string;
}) {
  const sent = useRef(false);
  const valueRef = useRef(value);
  valueRef.current = value;
  const inMock = useInMock();
  const floorRef = useRef({ floorText, inMock });
  floorRef.current = { floorText, inMock };
  // RR-476: the official 30 seconds to plan come first (Part 1); one clock for both, from the server's start of the part.
  const prep = part.prepSeconds ?? 0;
  const { left: total, restart } = useCountdown({
    seconds: prep + part.seconds,
    elapsedMs,
    running,
    onZero: () => {
      const f = floorRef.current;
      if (f.floorText !== undefined && timeUpOutcome({ secondsLeft: 0, text: f.floorText, inMock: f.inMock }) === "under-floor") return;
      // Time is up: submit whatever is there, once.
      if (sent.current) return;
      sent.current = true;
      onSubmit();
    },
  });
  const planning = total > part.seconds;
  const left = planning ? total - part.seconds : total;
  const outcome = floorText === undefined ? "running" : timeUpOutcome({ secondsLeft: left, text: floorText, inMock });
  const tryAgain = () => {
    restart();
    if (attemptId) void restartOnServer(attemptId, "clock");
  };

  const words = countWords(value); // RR-460: a word must contain a letter or a digit
  const low = !planning && left <= 30;

  if (part.locked) {
    return (
      <div className={CARD}>
        <p className="text-xs font-bold uppercase tracking-wider text-almi-text-muted">
          {label} · submitted
        </p>
        <p className="mt-1 text-sm text-almi-text-muted">{part.prompt}</p>
        <p className="mt-3 whitespace-pre-wrap rounded-xl border border-almi-ink/10 bg-almi-bg-peach/40 p-4 text-sm text-almi-ink">
          {part.text.trim() || "(nothing written)"}
        </p>
        <p className="mt-2 text-xs text-almi-text-muted">
          <span aria-hidden>🔒</span> Locked. Part 2 asks you to build on this, so it stays here
          — and it can no longer be changed.
        </p>
      </div>
    );
  }

  return (
    <div className={CARD}>
      <div className="flex items-start justify-between gap-4">
        <p className="text-base font-medium text-almi-ink">{part.prompt}</p>
        <span
          aria-live="polite"
          className={`shrink-0 rounded-full px-3 py-1 text-sm font-semibold tabular-nums ${
            low ? "bg-almi-coral/15 text-almi-coral-deep" : "bg-almi-bg-peach text-almi-ink"
          }`}
        >
          {planning ? `Plan: ${formatClock(left)}` : formatClock(left)}
        </span>
      </div>
      {planning && <p className="mt-2 text-xs text-almi-text-muted">30 seconds to read and plan. Writing opens when they are over.</p>}

      <textarea
        value={value}
        disabled={planning}
        readOnly={outcome === "under-floor"}
        onChange={(e) => onChange(e.target.value)}
        rows={8}
        placeholder="Write your response…"
        className="mt-4 w-full rounded-xl border border-almi-bg-peach bg-almi-paper p-4 text-sm text-almi-ink focus:border-almi-accent focus:outline-none"
      />

      <div className="mt-4 flex items-center justify-between gap-4">
        <p className="text-xs text-almi-text-muted">
          {words} word{words === 1 ? "" : "s"} · submits automatically
          when the time runs out
        </p>
        <button
          type="button"
          onClick={() => {
            if (sent.current) return;
            sent.current = true;
            onSubmit();
          }}
          disabled={busy || planning || Boolean(blocked)}
          className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-almi-coral px-7 py-3 text-base font-semibold text-almi-ink hover:bg-almi-coral-deep disabled:opacity-60"
        >
          {busy ? "Saving…" : submitLabel}
        </button>
      </div>
      {blocked && !planning && <p className="mt-2 text-xs text-almi-text-muted">{AI_FLOOR_HINT}</p>}
      {outcome === "under-floor" && attemptId && (
        <div className="mt-4">
          <TimeUpUnderFloor attemptId={attemptId} onTryAgain={tryAgain} />
        </div>
      )}
    </div>
  );
}
