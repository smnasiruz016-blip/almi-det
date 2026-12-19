"use client";

// Writing Sample composer — 30 seconds to read, 5 minutes to write, one submit.
//
// NOT staged. There is one prompt and nothing to withhold: the taker is meant to
// be reading it during the prep window, so the prompt is on screen from the
// start and only the textarea is disabled. Making the prep a server-enforced
// stage would add a round trip and protect nothing.
//
// THE PRACTICE NOTE IS NOT DECORATION. RR-419 (DET-15): in the 2026 DET this
// sample is scored for Writing and shared with schools, and the note says so.
// The sentence arrives in the PROJECTED PAYLOAD rather than being hardcoded
// here, so a redesign of this file cannot quietly drop it and
// gate:writing-leak can check it is there.

import { useRef } from "react";
import { useStagedAttempt, formatClock } from "@/components/det/useStagedAttempt";
import type { WSView } from "@/lib/det/tasks/writing-sample";
import { AI_FLOOR_HINT, belowAiFloor, countWords } from "@/lib/det/words";
import { useMockTimeUp } from "@/components/det/useMockTimeUp";
import { TimeUpUnderFloor, useInMock } from "@/components/det/TimeUpUnderFloor";
import { timeUpOutcome } from "@/lib/det/time-up";
import { restartOnServer, useCountdown, useDraft, useItemElapsedMs } from "@/components/det/AttemptClock";

export type { WSView };

const CARD = "rounded-2xl border border-almi-bg-peach bg-almi-paper p-6";

export function WritingSampleComposer({
  attemptId,
  prompt,
  view,
}: {
  attemptId: string;
  prompt: string;
  view: WSView;
}) {
  // Only `finish` is used — this type has no stages to advance through.
  const { busy, error, finish } = useStagedAttempt<WSView>(attemptId, view);
  const [text, setText] = useDraft(attemptId, "text", "");
  const sent = useRef(false);
  const textRef = useRef(text);
  textRef.current = text;
  // RR-465: at zero under the floor (practice only) nothing is sent: the honest line with "Try again" / "Next item".
  const inMock = useInMock();
  const inMockRef = useRef(inMock);
  inMockRef.current = inMock;
  // RR-476: one clock for planning and writing, from the moment the server opened the item, so a reload keeps it.
  const { left: total, restart } = useCountdown({
    seconds: view.prepSeconds + view.writeSeconds,
    elapsedMs: useItemElapsedMs(),
    onZero: () => {
      if (timeUpOutcome({ secondsLeft: 0, text: textRef.current, inMock: inMockRef.current }) === "under-floor") return;
      if (sent.current) return;
      sent.current = true;
      void finish({ text: textRef.current });
    },
  });
  const phase: "prep" | "write" = total > view.writeSeconds ? "prep" : "write";
  const left = phase === "prep" ? total - view.writeSeconds : total;
  const outcome = phase === "write" ? timeUpOutcome({ secondsLeft: left, text, inMock }) : "running";
  const tryAgain = () => {
    restart();
    void restartOnServer(attemptId, "clock");
  };

  const words = countWords(text); // RR-460: a word must contain a letter or a digit
  const low = phase === "write" && left <= 30;
  // RR-460: in the mock, when the section's time is up, what is written is sent once.
  useMockTimeUp(() => {
    if (sent.current) return;
    sent.current = true;
    return finish({ text: textRef.current });
  });

  return (
    <div className="space-y-6">
      <p className="text-sm text-almi-text">{prompt}</p>

      <p className="rounded-lg border border-almi-bg-peach bg-almi-bg-peach/40 px-3 py-2 text-xs text-almi-text">
        {view.practiceNote}
      </p>

      <div className={CARD}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-almi-accent-deep">
              {view.category} · {view.topic}
            </p>
            <p className="mt-2 text-base font-medium text-almi-ink">{view.prompt}</p>
          </div>
          <span
            aria-live="polite"
            className={`shrink-0 rounded-full px-3 py-1 text-sm font-semibold tabular-nums ${
              low ? "bg-almi-coral/15 text-almi-coral-deep" : "bg-almi-bg-peach text-almi-ink"
            }`}
          >
            {formatClock(left)}
          </span>
        </div>

        <p className="mt-2 text-xs text-almi-text-muted">
          {phase === "prep"
            ? "Reading time — writing opens when the timer reaches zero."
            : "Write about the question in full, clear sentences."}
        </p>

        <textarea
          value={text}
          disabled={phase === "prep"}
          readOnly={outcome === "under-floor"}
          onChange={(e) => setText(e.target.value)}
          rows={10}
          placeholder={phase === "prep" ? "Read the prompt first…" : "Write your response…"}
          className="mt-4 w-full rounded-xl border border-almi-bg-peach bg-almi-paper p-4 text-sm text-almi-ink focus:border-almi-accent focus:outline-none disabled:cursor-not-allowed disabled:bg-almi-bg-peach/40 disabled:text-almi-text-muted"
        />

        <div className="mt-4 flex items-center justify-between gap-4">
          <p className="text-xs text-almi-text-muted">
            {words} word{words === 1 ? "" : "s"} · submits
            automatically when the time runs out
          </p>
          <button
            type="button"
            onClick={() => {
              if (sent.current) return;
              sent.current = true;
              finish({ text });
            }}
            disabled={busy || phase === "prep" || belowAiFloor(text)}
            className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-almi-coral px-7 py-3 text-base font-semibold text-almi-ink hover:bg-almi-coral-deep disabled:opacity-60"
          >
            {busy ? "Checking…" : "Submit"}
          </button>
        </div>
      </div>

      {phase === "write" && belowAiFloor(text) && <p className="text-xs text-almi-text-muted">{AI_FLOOR_HINT}</p>}
      {outcome === "under-floor" && <TimeUpUnderFloor attemptId={attemptId} onTryAgain={tryAgain} />}
      {error && <p className="text-sm font-medium text-almi-coral-deep">{error}</p>}
    </div>
  );
}
