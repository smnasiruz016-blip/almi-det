// Shared honest subscore-range cards (RR-419: Listening, Speaking, Reading,
// Writing — the four 2026 DET subscores). Used by the single-attempt result, the
// session aggregate and the dashboard. Each card is a 10–160 range, never a
// single number; a skill with no practice says so instead of guessing.

import type { Range, SubscoreEstimate } from "@/lib/det/types";
import { SUBSCORE_KEYS, SUBSCORE_LABEL, SUBSCORE_MEANING } from "@/lib/det/types";
import { cefrHint, formatRange, rangeMidpoint } from "@/lib/det/scale";
import { SKILL_STYLE } from "@/lib/det/skill-style";

export function SubscoreRanges({
  estimate,
  overall = null,
}: {
  estimate: SubscoreEstimate;
  /** The overall practice range, shown only when all four subscores exist. */
  overall?: Range | null;
}) {
  return (
    <div className="space-y-3">
      {overall && (
        <div className="rounded-2xl border border-almi-accent/40 bg-almi-accent/10 p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-almi-accent-deep">Overall practice range</p>
          <p className="mt-1 text-3xl font-bold tabular-nums text-almi-ink">{formatRange(overall)}</p>
          <p className="mt-1 text-xs text-almi-text">
            The average of your four subscore ranges, rounded up to the next score ending in 0 or 5 — the official rule,
            applied to each end of the range.
          </p>
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        {SUBSCORE_KEYS.map((k) => {
          const range = estimate[k];
          const st = SKILL_STYLE[k];
          return (
            <div key={k} className={`rounded-2xl border ${st.border} ${st.bg} p-5`}>
              <div className="flex items-baseline justify-between gap-2">
                <h3 className={`text-sm font-semibold ${st.ink}`}>
                  <span aria-hidden className="mr-1.5 font-bold">{st.letter}</span>
                  {SUBSCORE_LABEL[k]}
                </h3>
                {range && (
                  <span className={`rounded-full bg-white/70 px-2 py-0.5 text-xs font-semibold ${st.ink}`}>
                    CEFR {cefrHint(rangeMidpoint(range))} (approx.)
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-almi-text">{SUBSCORE_MEANING[k]}</p>
              {range ? (
                <>
                  <p className={`mt-3 text-2xl font-bold tabular-nums ${st.ink}`}>{formatRange(range)}</p>
                  <p className="mt-1 text-xs text-almi-text">Practice estimate on the 10–160 scale.</p>
                </>
              ) : (
                <p className="mt-3 text-sm text-almi-text">Not practiced yet.</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
