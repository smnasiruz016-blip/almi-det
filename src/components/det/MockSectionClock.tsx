"use client";

// RR-460 · the mock's section clock and the "away" choice (the RR-458/RR-460 mock countdown standard).
//
// MockSection wraps the composer of the current mock step. It shows a countdown to the section's deadline, which comes from the
// server (the step's start + the section's minutes, src/lib/det/mock-clock.ts), so a reload never gives fresh time. At zero, with
// the learner on the page, it locks the inputs, says "Time is up for this section", lets the composer send what the learner had
// (useMockTimeUp), then closes the section on the server and moves the mock on. If the page only notices the zero late (the tab or
// the computer was asleep), it does not close anything: it reloads, and the server shows MockAwayChoice instead.
//
// MockAwayChoice is what the server renders when the deadline passed while the learner was away: never a silent submit, always an
// explicit "Submit what I had" or "Start this section again".

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { MOCK_TIME_UP_EVENT, type MockTimeUpDetail } from "@/components/det/useMockTimeUp";
import { InMockContext } from "@/components/det/TimeUpUnderFloor";
import { clearDraft } from "@/components/det/AttemptClock";

export const TIME_UP_LINE = "Time is up for this section";
export const AWAY_LINE = "Time ran out for this section while you were away";

/** A zero first noticed this late means the learner was not there when it happened. */
const LATE_NOTICE_MS = 5_000;
/** The longest the clock waits for the answers the composers send at zero (an AI rating can take a while). */
const SEND_WAIT_MS = 45_000;

function clock(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

async function close(attemptId: string, action: "timeup" | "submit" | "restart"): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch("/api/det/mock/close", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ attemptId, action }),
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    return { ok: res.ok && data.ok === true, error: data.error };
  } catch {
    return { ok: false, error: "Network error. Try again." };
  }
}

export function MockSection({
  attemptId,
  deadline,
  serverNow,
  children,
}: {
  attemptId: string;
  /** The section's deadline (ms since epoch), from the server. */
  deadline: number;
  /** The server's clock when the page was rendered, to correct the browser's clock. */
  serverNow: number;
  children: ReactNode;
}) {
  const router = useRouter();
  const [offset] = useState(() => serverNow - Date.now());
  const [left, setLeft] = useState(() => deadline - serverNow);
  const [locked, setLocked] = useState(false);
  const fired = useRef(false);

  useEffect(() => {
    const tick = () => {
      const ms = deadline - (Date.now() + offset);
      setLeft(ms);
      if (ms > 0 || fired.current) return;
      fired.current = true;
      if (-ms > LATE_NOTICE_MS) {
        router.refresh(); // the learner was away when it ended: the server shows the explicit choice
        return;
      }
      setLocked(true);
      const detail: MockTimeUpDetail = { waitFor: [] };
      window.dispatchEvent(new CustomEvent(MOCK_TIME_UP_EVENT, { detail }));
      const wait = Promise.race([Promise.allSettled(detail.waitFor), new Promise((r) => setTimeout(r, SEND_WAIT_MS))]);
      void wait.then(() => close(attemptId, "timeup")).then(() => router.refresh());
    };
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [attemptId, deadline, offset, router]);

  const low = left <= 30_000;
  return (
    <div className="space-y-4">
      <div
        role="timer"
        aria-live="polite"
        className={`sticky top-[120px] z-10 flex items-center justify-between rounded-xl border px-4 py-2 text-sm font-semibold ${
          low ? "border-almi-coral/40 bg-almi-coral/10 text-almi-coral-deep" : "border-almi-bg-peach bg-almi-paper text-almi-ink"
        }`}
      >
        <span>Mock test · this section</span>
        <span className="tabular-nums">{locked ? TIME_UP_LINE : `${clock(left)} left`}</span>
      </div>
      {locked && (
        <p className="rounded-xl border border-almi-coral/40 bg-almi-coral/10 px-4 py-3 text-sm font-semibold text-almi-ink">
          {TIME_UP_LINE}. Your answers so far are being saved, then the mock moves on.
        </p>
      )}
      <fieldset disabled={locked} aria-disabled={locked} className="m-0 min-w-0 border-0 p-0">
        {/* RR-465: the composers' own practice time-up panel ("Try again" / "Next item") never shows inside the mock. */}
        <InMockContext.Provider value={true}>{children}</InMockContext.Provider>
      </fieldset>
    </div>
  );
}

export function MockAwayChoice({ attemptId }: { attemptId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState<null | "submit" | "restart">(null);
  const [error, setError] = useState<string | null>(null);
  const choose = async (action: "submit" | "restart") => {
    setBusy(action);
    setError(null);
    const r = await close(attemptId, action);
    if (!r.ok) {
      setError(r.error ?? "Something went wrong. Try again.");
      setBusy(null);
      return;
    }
    clearDraft(attemptId); // RR-476: nothing typed before is brought back into a closed or restarted section
    router.refresh();
  };
  return (
    <div className="space-y-4 rounded-2xl border border-almi-coral/40 bg-almi-coral/10 p-6">
      <h2 className="text-xl font-semibold text-almi-ink">{AWAY_LINE}</h2>
      <p className="text-sm text-almi-text">
        Nothing has been submitted. Choose what happens to this section: submit the answers that were saved before the time ran
        out, or start this section again with its full time.
      </p>
      <div className="flex flex-wrap gap-3">
        <button type="button" className="lv-btn lv-btn-primary" disabled={busy !== null} onClick={() => choose("submit")}>
          {busy === "submit" ? "Submitting…" : "Submit what I had"}
        </button>
        <button type="button" className="lv-btn lv-btn-ghost" disabled={busy !== null} onClick={() => choose("restart")}>
          {busy === "restart" ? "Starting…" : "Start this section again"}
        </button>
      </div>
      {error && <p className="text-sm font-medium text-almi-coral-deep">{error}</p>}
    </div>
  );
}
