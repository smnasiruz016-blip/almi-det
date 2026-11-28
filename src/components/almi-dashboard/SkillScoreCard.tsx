// RR-419 (DET-18) · a reusable skill card: one skill, its honest practice range
// (or an empty state), how many scored tasks it rests on, and one action.
// Product-neutral — labels, scale and colours are props.

import Link from "next/link";

type Props = {
  label: string;
  letter: string;
  meaning: string;
  range: readonly [number, number] | null;
  /** e.g. "on the 10–160 scale" */
  scaleNote: string;
  /** scored tasks behind the range (real count) */
  count: number;
  emptyText: string;
  tint: { bg: string; ink: string; border: string; mark: string };
  /** position of the range on the scale, for the thin bar (0..1) */
  scale: { min: number; max: number };
  href?: string;
  cta?: string;
};

export function SkillScoreCard({ label, letter, meaning, range, scaleNote, count, emptyText, tint, scale, href, cta }: Props) {
  const pct = (v: number) => `${(((v - scale.min) / (scale.max - scale.min)) * 100).toFixed(1)}%`;
  return (
    <div className={`flex h-full flex-col rounded-2xl border ${tint.border} ${tint.bg} p-5`}>
      <div className="flex items-center gap-3">
        <span aria-hidden className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-white/70 text-base font-bold ${tint.ink}`}>
          {letter}
        </span>
        <div className="min-w-0">
          <h3 className={`text-base font-semibold ${tint.ink}`}>{label}</h3>
          <p className="text-xs text-almi-text">{meaning}</p>
        </div>
      </div>
      {range ? (
        <>
          <p className={`mt-4 text-3xl font-bold tabular-nums ${tint.ink}`}>
            {range[0]}–{range[1]}
          </p>
          <p className="mt-1 text-xs text-almi-text">
            Practice range {scaleNote} · from {count} scored {count === 1 ? "task" : "tasks"}
          </p>
          <div className="relative mt-3 h-2 rounded-full bg-white/80" aria-hidden>
            <div className={`absolute inset-y-0 rounded-full ${tint.mark}`} style={{ left: pct(range[0]), width: `calc(${pct(range[1])} - ${pct(range[0])})`, minWidth: "0.5rem" }} />
          </div>
        </>
      ) : (
        <p className="mt-4 flex-1 text-sm text-almi-text">{emptyText}</p>
      )}
      {href && cta && (
        <Link href={href} className={`mt-4 inline-flex min-h-[44px] items-center text-sm font-semibold ${tint.ink} hover:underline`}>
          {cta} →
        </Link>
      )}
    </div>
  );
}
