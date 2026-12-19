// RR-476 · the mock's score report, laid out like the official one: the overall score and eight subscores (four individual, four
// integrated), on the 10–160 scale with the official rounding and the CEFR band. Every number is a range, because a mock is an unofficial
// estimate and not the calibrated adaptive test; the page says so first.

import { INTEGRATED, integratedRange } from "@/lib/det/integrated";
import { cefrOfRange, DET_MAX, DET_MIN, formatRange } from "@/lib/det/scale";
import { SKILL_STYLE } from "@/lib/det/skill-style";
import { SUBSCORE_KEYS, SUBSCORE_LABEL, SUBSCORE_MEANING, type Range, type SubscoreEstimate } from "@/lib/det/types";

function Bar({ range, color }: { range: Range; color: string }) {
  const at = (n: number) => ((n - DET_MIN) / (DET_MAX - DET_MIN)) * 100;
  return (
    <div aria-hidden className="relative mt-3 h-2.5 w-full rounded-full bg-white/70">
      <div className="absolute h-2.5 rounded-full" style={{ left: `${at(range[0])}%`, width: `${Math.max(3, at(range[1]) - at(range[0]))}%`, background: color }} />
    </div>
  );
}

function Cell({ label, meaning, range, tint, ink, color }: { label: string; meaning: string; range: Range | null; tint: string; ink: string; color: string }) {
  return (
    <li className={`rounded-2xl ${tint} p-5`}>
      <div className="flex items-baseline justify-between gap-2">
        <h3 className={`text-base font-bold ${ink}`}>{label}</h3>
        {range && <span className={`rounded-full bg-white/80 px-2 py-0.5 text-xs font-semibold ${ink}`}>CEFR {cefrOfRange(range)}</span>}
      </div>
      <p className="mt-0.5 text-xs text-almi-text">{meaning}</p>
      {range ? (
        <>
          <p className={`mt-2 text-2xl font-extrabold tabular-nums ${ink}`}>{formatRange(range)}</p>
          <Bar range={range} color={color} />
        </>
      ) : (
        <p className="mt-2 text-sm text-almi-text">No answer to score in this mock.</p>
      )}
    </li>
  );
}

export function MockScoreReport({ estimate, overall }: { estimate: SubscoreEstimate; overall: Range | null }) {
  return (
    <section aria-labelledby="report-h" className="space-y-6">
      <div className="rounded-[1.75rem] p-6 sm:p-8" style={{ background: "var(--lv-deep)", color: "var(--lv-on-deep)" }}>
        <p className="lv-eyebrow lv-accent-text">Unofficial estimate</p>
        <h2 id="report-h" className="mt-1 text-xl font-bold">Overall score</h2>
        {overall ? (
          <>
            <p className="mt-2 text-5xl font-extrabold tabular-nums">{formatRange(overall)}</p>
            <p className="mt-2 text-base font-semibold">CEFR {cefrOfRange(overall)} · scale 10–160</p>
          </>
        ) : (
          <p className="mt-2 text-base">An overall score needs all four skills. At least one had no answer to score.</p>
        )}
        <p className="mt-3 max-w-2xl text-sm">
          The average of the four individual subscores, rounded up to the next score ending in 0 or 5: the official rule, applied to each end of the range.
          Only the official test gives a real score.
        </p>
      </div>

      <div>
        <h2 className="lv-h3 lv-ink">Individual subscores</h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {SUBSCORE_KEYS.map((k) => (
            <Cell key={k} label={SUBSCORE_LABEL[k]} meaning={SUBSCORE_MEANING[k]} range={estimate[k]} tint={SKILL_STYLE[k].bg} ink={SKILL_STYLE[k].ink} color={`var(--lv-skill-${k})`} />
          ))}
        </ul>
      </div>

      <div>
        <h2 className="lv-h3 lv-ink">Integrated subscores</h2>
        <p className="lv-muted mt-1 text-sm">Each is the average of two individual subscores, as on the official report.</p>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {INTEGRATED.map((s) => (
            <Cell key={s.key} label={s.label} meaning={s.meaning} range={integratedRange(estimate, s.of)} tint="bg-almi-bg-peach" ink="text-almi-ink" color="var(--lv-brand)" />
          ))}
        </ul>
      </div>
    </section>
  );
}
