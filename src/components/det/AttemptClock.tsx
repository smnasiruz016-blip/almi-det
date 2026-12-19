"use client";

// RR-476 · the browser half of the item clock (src/lib/det/practice-clock.ts), shared by every timed composer.
//
// The page tells the composer how long the item has been open on the server (AttemptClock), so the countdown continues after a reload
// instead of starting again. useCountdown fires once at zero. If the zero is only noticed late (the tab or the computer was asleep), it
// does not send anything: it reloads the page, and the server asks the learner what to do (PracticeAwayChoice, or MockAwayChoice).
//
// useDraft keeps what is typed in this browser tab (sessionStorage), so a reload does not lose it. Drafts never leave the browser.

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";

const Ctx = createContext<{ elapsedMs: number }>({ elapsedMs: 0 });

export function AttemptClock({ elapsedMs, children }: { elapsedMs: number; children: ReactNode }) {
  return <Ctx.Provider value={{ elapsedMs }}>{children}</Ctx.Provider>;
}

/** How long this item had been open on the server when the page was made. */
export const useItemElapsedMs = (): number => useContext(Ctx).elapsedMs;

/** A zero first noticed this late means the learner was not there when it happened. */
const LATE_NOTICE_MS = 5_000;

export function useCountdown({ seconds, elapsedMs, running = true, onZero }: { seconds: number; elapsedMs: number; running?: boolean; onZero?: () => void }) {
  const router = useRouter();
  const [startMs, setStartMs] = useState(() => Date.now() - elapsedMs);
  const [left, setLeft] = useState(() => Math.max(0, Math.ceil(seconds - elapsedMs / 1000)));
  const fired = useRef(false);
  const cb = useRef(onZero);
  useEffect(() => {
    cb.current = onZero;
  });
  useEffect(() => {
    if (!running || !seconds) return;
    const tick = () => {
      const ms = startMs + seconds * 1000 - Date.now();
      setLeft(Math.max(0, Math.ceil(ms / 1000)));
      if (ms > 0 || fired.current) return;
      fired.current = true;
      clearInterval(id);
      if (-ms > LATE_NOTICE_MS) router.refresh();
      else cb.current?.();
    };
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [seconds, startMs, running, router]);
  const restart = useCallback(() => {
    fired.current = false;
    setStartMs(Date.now());
    setLeft(seconds);
  }, [seconds]);
  return { left, restart };
}

/** "Try again" restarts the clock here and on the server, so a reload right after it does not say the time is over. */
export async function restartOnServer(attemptId: string, mode: "clock" | "fresh"): Promise<boolean> {
  try {
    const res = await fetch("/api/det/practice/restart", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ attemptId, mode }) });
    return res.ok;
  } catch {
    return false;
  }
}

const draftKey = (attemptId: string) => `almidet.draft.${attemptId}`;

export function readDraft(attemptId: string): Record<string, unknown> {
  try {
    const d: unknown = JSON.parse(window.sessionStorage.getItem(draftKey(attemptId)) ?? "{}");
    return d && typeof d === "object" ? (d as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export function clearDraft(attemptId: string): void {
  try {
    window.sessionStorage.removeItem(draftKey(attemptId));
  } catch {
    /* storage may be blocked: then there is no draft to clear */
  }
}

/** A value the learner is typing, kept for a reload under this item's draft. Starts with `initial` (what the server already holds). */
export function useDraft<T>(attemptId: string, part: string, initial: T): [T, (v: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useState<T>(initial);
  const loaded = useRef(false);
  useEffect(() => {
    const d = readDraft(attemptId);
    if (part in d) setValue(d[part] as T);
    loaded.current = true;
  }, [attemptId, part]);
  useEffect(() => {
    if (!loaded.current || value === initial) return;
    try {
      window.sessionStorage.setItem(draftKey(attemptId), JSON.stringify({ ...readDraft(attemptId), [part]: value }));
    } catch {
      /* storage may be blocked: typing still works, a reload just loses it */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `initial` is the mount value
  }, [attemptId, part, value]);
  return [value, setValue];
}
