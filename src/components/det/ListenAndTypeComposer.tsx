"use client";

// Listen and Type composer. Plays server-generated audio (the sentence text
// never reaches the client) a limited number of times; the user types what they
// hear. Marking is server-side and lenient.

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useMockTimeUp } from "@/components/det/useMockTimeUp";
import { formatClock } from "@/components/det/useStagedAttempt";

/** RR-419 · the official time for one sentence (DET Question Guide 2026): 1 minute. What is typed when it runs out is sent. */
const SECONDS = 60;

const MAX_PLAYS = 3;

export function ListenAndTypeComposer({
  attemptId,
  prompt,
}: {
  attemptId: string;
  prompt: string;
}) {
  const router = useRouter();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [plays, setPlays] = useState(0);
  const [typed, setTyped] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [audioError, setAudioError] = useState(false);
  const startedAt = useState(() => Date.now())[0];
  const [left, setLeft] = useState(SECONDS);
  const sent = useRef(false);
  const typedRef = useRef("");
  typedRef.current = typed;

  useEffect(() => {
    const t = setInterval(() => {
      const s = Math.max(0, SECONDS - Math.floor((Date.now() - startedAt) / 1000));
      setLeft(s);
      if (s <= 0) {
        clearInterval(t);
        void submit();
      }
    }, 500);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one clock per attempt
  }, [startedAt]);

  function play() {
    if (plays >= MAX_PLAYS) return;
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = 0;
    el.play().then(
      () => setPlays((p) => p + 1),
      () => setAudioError(true),
    );
  }

  // RR-460: in the mock, when the section's time is up, the answers given so far are sent once.
  useMockTimeUp(() => submit());

  async function submit() {
    if (sent.current) return;
    sent.current = true;
    const typed = typedRef.current;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/det/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attemptId,
          response: { typed },
          timeSpentSeconds: Math.round((Date.now() - startedAt) / 1000),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Something went wrong. Try again.");
        setSubmitting(false);
        sent.current = false;
        return;
      }
      router.refresh();
    } catch {
      setError("Network error. Try again.");
      setSubmitting(false);
      sent.current = false;
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <p className="text-sm text-almi-text">{prompt}</p>
        <span className="shrink-0 text-xs font-semibold text-almi-text-muted" aria-live="polite">{formatClock(left)} left</span>
      </div>
      <p className="rounded-lg border border-almi-bg-peach bg-almi-bg-peach/40 px-3 py-2 text-xs text-almi-text">
        Spelling and punctuation count: the closer your sentence is to the one you heard, the higher the score.
      </p>

      <audio
        ref={audioRef}
        src={`/api/det/audio/${attemptId}`}
        preload="none"
        onError={() => setAudioError(true)}
      />

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={play}
          disabled={plays >= MAX_PLAYS}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-almi-accent px-6 py-3 text-base font-semibold text-almi-ink hover:bg-almi-accent-deep disabled:opacity-50"
        >
          <span aria-hidden>▶</span> Play audio
        </button>
        <span className="text-sm text-almi-text-muted">
          {plays >= MAX_PLAYS ? "No plays left" : `${MAX_PLAYS - plays} play${MAX_PLAYS - plays === 1 ? "" : "s"} left`}
        </span>
      </div>

      {audioError && (
        <p className="text-sm text-almi-coral-deep">
          Audio could not load. Make sure your sound is on, then try Play again.
        </p>
      )}

      <div>
        <label htmlFor="typed" className="mb-1 block text-sm font-medium text-almi-ink">
          Type what you heard
        </label>
        <textarea
          id="typed"
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          rows={3}
          placeholder="Type the sentence…"
          className="w-full rounded-xl border border-almi-bg-peach bg-almi-paper p-4 text-sm text-almi-ink focus:border-almi-accent focus:outline-none"
        />
      </div>

      {error && <p className="text-sm font-medium text-almi-coral-deep">{error}</p>}

      <button
        type="button"
        onClick={submit}
        disabled={submitting || typed.trim().length === 0}
        className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-almi-coral px-6 py-3 text-sm font-semibold text-almi-ink hover:bg-almi-coral-deep disabled:opacity-60"
      >
        {submitting ? "Checking…" : "Submit answer"}
      </button>
    </div>
  );
}
