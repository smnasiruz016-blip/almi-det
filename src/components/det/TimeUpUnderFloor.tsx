"use client";

// RR-465 · the way out when a timed writing PRACTICE item reaches zero under the AI floor (src/lib/det/time-up.ts).
// Before RR-465 the box locked, Submit stayed disabled under the floor, and the learner was stuck. Now every timed writing composer
// shows this panel instead: the honest line, "Try again" (same item, clock restarted, text kept) and "Next item" (the next item from
// the learner's picker, nextItemAction). Inside the mock it is never shown: MockSection provides InMockContext and its own clock
// ends the section.

import { createContext, useContext } from "react";
import { nextItemAction } from "@/lib/det/next-item-action";
import { NEXT_ITEM_LABEL, TIME_UP_FLOOR_LINE, TRY_AGAIN_LABEL } from "@/lib/det/time-up";

/** True inside a mock section (set by MockSection). */
export const InMockContext = createContext(false);

export function useInMock(): boolean {
  return useContext(InMockContext);
}

export function TimeUpUnderFloor({ attemptId, onTryAgain }: { attemptId: string; onTryAgain: () => void }) {
  return (
    <div role="alert" className="rounded-xl border border-almi-coral/40 bg-almi-coral/10 px-4 py-3 text-sm text-almi-ink">
      <p className="font-semibold">{TIME_UP_FLOOR_LINE}</p>
      <p className="mt-1 text-almi-text">Nothing was sent. Try this item again with the clock restarted, or go on to the next item.</p>
      <div className="mt-3 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onTryAgain}
          className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-almi-coral px-6 py-2 text-sm font-semibold text-almi-ink hover:bg-almi-coral-deep"
        >
          {TRY_AGAIN_LABEL}
        </button>
        <form action={nextItemAction}>
          <input type="hidden" name="attemptId" value={attemptId} />
          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-almi-ink/15 bg-almi-paper px-6 py-2 text-sm font-semibold text-almi-ink hover:border-almi-coral"
          >
            {NEXT_ITEM_LABEL} →
          </button>
        </form>
      </div>
    </div>
  );
}
