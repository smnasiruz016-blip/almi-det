// RR-419 (DET-18) · a reusable progress bar with a real numerator and
// denominator. Never animated.

type Props = {
  label: string;
  value: number;
  max: number;
  /** e.g. "3 of 4 skills" */
  valueText: string;
  detail?: string;
  fillClass: string;
};

export function ProgressMeter({ label, value, max, valueText, detail, fillClass }: Props) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-semibold text-almi-ink">{label}</span>
        <span className="text-sm tabular-nums text-almi-text">{valueText}</span>
      </div>
      <div
        className="mt-2 h-3 overflow-hidden rounded-full bg-almi-bg-peach"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={valueText}
      >
        <div className={`h-full rounded-full ${fillClass}`} style={{ width: `${pct}%` }} />
      </div>
      {detail && <p className="mt-1.5 text-xs text-almi-text-muted">{detail}</p>}
    </div>
  );
}
