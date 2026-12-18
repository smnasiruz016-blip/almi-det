"use client";

// RR-460 · the mock's section clock (MockSectionClock) reaches zero while the learner is on the page: it locks the section and
// fires MOCK_TIME_UP_EVENT once. A composer that still holds unsent answers in the browser (typed text, filled gaps) listens with
// this hook and sends them, so the answers already given count. The clock waits for every promise a listener hands back, then
// closes the section on the server and moves the mock on.

import { useEffect, useRef } from "react";

export const MOCK_TIME_UP_EVENT = "det:mock-time-up";

export type MockTimeUpDetail = { waitFor: Promise<unknown>[] };

/** Register a sender for the mock's time-up. `send` should post what the learner has (once) and resolve when the post is done. */
export function useMockTimeUp(send: () => Promise<unknown> | void): void {
  const ref = useRef(send);
  useEffect(() => {
    ref.current = send;
  });
  useEffect(() => {
    const on = (e: Event) => {
      const detail = (e as CustomEvent<MockTimeUpDetail>).detail;
      const p = ref.current();
      if (p && detail?.waitFor) detail.waitFor.push(Promise.resolve(p).catch(() => undefined));
    };
    window.addEventListener(MOCK_TIME_UP_EVENT, on);
    return () => window.removeEventListener(MOCK_TIME_UP_EVENT, on);
  }, []);
}
