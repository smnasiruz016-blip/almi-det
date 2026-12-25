"use client";

// Write About the Photo composer. The user writes a description; submit becomes
// available at the minimum word count. Scoring is an AI trait read (server-side) turned
// into an honest practice range.
//
// `alt` is the item TITLE, which the page already shows as its <h1>. It is
// deliberately NOT the scene description the AI rater judges against — that
// text is server-only and never projected to the client (see
// src/lib/det/client-payload.ts). Showing it here would hand the test-taker the
// exact sentence they are scored on.

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AI_FLOOR_HINT, belowAiFloor, countWords } from "@/lib/det/words";
import { useMockTimeUp } from "@/components/det/useMockTimeUp";
import { TimeUpUnderFloor, useInMock } from "@/components/det/TimeUpUnderFloor";
import { TIME_UP_FLOOR_LINE, timeUpOutcome } from "@/lib/det/time-up";
import { restartOnServer, useCountdown, useDraft, useItemElapsedMs } from "@/components/det/AttemptClock";

export function WriteAboutPhotoComposer({
  attemptId,
  prompt,
  imageUrl,
  alt,
  minWords,
}: {
  attemptId: string;
  prompt: string;
  imageUrl: string;
  alt: string;
  minWords: number;
}) {
  const router = useRouter();
  const [text, setText] = useDraft(attemptId, "text", "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [upgrade, setUpgrade] = useState(false);
  // RR-465: "Try again" restarts the clock, so the start time can be reset.
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const wordCount = useMemo(() => countWords(text), [text]);
  // RR-419 (DET-16): the guide sets no word minimum, so none is shown or enforced here.
  void minWords;
  // RR-460: Submit asks for AI feedback, so it opens at AlmiDET's real-words floor (the server checks it too).
  const ready = !belowAiFloor(text);
  // RR-419: the official time is 1 minute. When it is over the text is locked (nothing is sent without the learner pressing Submit,
  // because this is the AI-rated task).
  // RR-476: the minute runs from the moment the server opened the item, so a reload keeps it.
  const { left, restart } = useCountdown({ seconds: 60, elapsedMs: useItemElapsedMs() });
  // RR-465: at zero under the floor the learner is never stuck: the honest line with "Try again" / "Next item" (never in the mock).
  const inMock = useInMock();
  const outcome = timeUpOutcome({ secondsLeft: left, text, inMock });
  const tryAgain = () => {
    setStartedAt(Date.now());
    restart();
    void restartOnServer(attemptId, "clock");
    setError(null);
  };

  // RR-460: in the mock, when the section's time is up, what is written is sent (the server records "too short" under the floor).
  useMockTimeUp(() => (submitting ? undefined : submit()));

  async function submit() {
    setSubmitting(true);
    setError(null);
    setUpgrade(false);
    try {
      const res = await fetch("/api/det/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attemptId,
          response: { text },
          timeSpentSeconds: Math.round((Date.now() - startedAt) / 1000),
        }),
      });
      const data = await res.json();
      if (res.status === 402) {
        setUpgrade(true);
        if (typeof data.error === "string") setError(data.error); // RR-397: the honest reason (used, busy today, or the 48 hours are over)
        setSubmitting(false);
        return;
      }
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Something went wrong. Try again.");
        setSubmitting(false);
        return;
      }
      router.refresh();
    } catch {
      setError("Network error. Try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <p className="text-sm text-almi-text">{prompt}</p>
        <span className="shrink-0 text-xs font-semibold text-almi-text-muted" aria-live="polite">
          {left > 0 ? `0:${String(left).padStart(2, "0")} left` : outcome === "under-floor" ? TIME_UP_FLOOR_LINE : "Time is up: submit what you wrote"}
        </span>
      </div>

      <figure className="overflow-hidden rounded-2xl border border-almi-bg-peach bg-almi-bg">
        {imageUrl ? (
          // Plain <img> (no next/image domain config needed for the checkpoint).
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt={alt} className="max-h-[60vh] min-h-40 w-full object-contain" />
        ) : (
          <div className="flex h-56 items-center justify-center bg-almi-accent/10 px-6 text-center">
            <span className="text-sm font-medium text-almi-ink">{alt}</span>
          </div>
        )}
        <figcaption className="border-t border-almi-bg-peach px-4 py-2 text-xs text-almi-text-muted">
          The scene to describe{imageUrl ? "" : " (illustrative — production uses licensed photos)"}.
        </figcaption>
      </figure>

      <div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          readOnly={left <= 0}
          rows={7}
          placeholder="Describe what you see…"
          className="w-full rounded-xl border border-almi-bg-peach bg-almi-paper p-4 text-sm text-almi-ink focus:border-almi-accent focus:outline-none"
        />
        <div className="mt-1 flex items-center justify-between text-xs">
          <span className={ready ? "text-almi-teal" : "text-almi-text-muted"}>
            {wordCount} word{wordCount === 1 ? "" : "s"}
          </span>
          <span className="text-almi-text-muted">Describe what is happening, in full sentences.</span>
        </div>
        {!ready && <p className="mt-1 text-xs text-almi-text-muted">{AI_FLOOR_HINT}</p>}
      </div>

      {upgrade && (
        <div className="rounded-xl border border-almi-accent/40 bg-almi-accent/10 px-4 py-3 text-sm text-almi-ink">
          AI feedback is part of AlmiDET Pro.{" "}
          <a href="/pricing" className="font-semibold underline">
            Unlock for $15/month
          </a>
          .
        </div>
      )}
      {error && <p className="text-sm font-medium text-almi-coral-deep">{error}</p>}

      {outcome === "under-floor" && <TimeUpUnderFloor attemptId={attemptId} onTryAgain={tryAgain} />}

      <button
        type="button"
        onClick={submit}
        disabled={submitting || !ready}
        className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-almi-coral px-6 py-3 text-sm font-semibold text-almi-ink hover:bg-almi-coral-deep disabled:opacity-60"
      >
        {submitting ? "Scoring…" : "Submit for feedback"}
      </button>
    </div>
  );
}
