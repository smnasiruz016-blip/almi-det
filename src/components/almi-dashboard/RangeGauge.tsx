// RR-419 (DET-18) · a reusable half-circle gauge that shows a RANGE, never one
// exact number. Product-neutral: every label, bound and colour comes in through
// props, so another AlmiWorld product can reuse it with its own scale.
//
// Pure SVG, no animation (nothing moves, with or without reduced motion).

type Props = {
  min: number;
  max: number;
  /** The honest range to draw as a band, or null for an empty gauge. */
  range: readonly [number, number] | null;
  /** Optional target, drawn as a tick on the track. */
  target?: number | null;
  /** CSS colour for the band (a CSS variable works). */
  bandColor: string;
  /** CSS colour for the target tick. */
  targetColor?: string;
  /** Accessible summary, e.g. "Overall practice range 95 to 110 on 10 to 160". */
  title: string;
  /** Big text in the middle (e.g. "95–110"), or the empty text. */
  centerText: string;
  /** Small text under it. */
  caption?: string;
};

const R = 80;
const CX = 100;
const CY = 100;

/** a point on the half circle for value v (min at the left, max at the right) */
function at(v: number, min: number, max: number): [number, number] {
  const t = Math.min(1, Math.max(0, (v - min) / (max - min)));
  const a = Math.PI * (1 - t);
  return [CX + R * Math.cos(a), CY - R * Math.sin(a)];
}

function arc(from: number, to: number, min: number, max: number): string {
  const [x1, y1] = at(from, min, max);
  const [x2, y2] = at(to, min, max);
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${R} ${R} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

export function RangeGauge({ min, max, range, target, bandColor, targetColor = "currentColor", title, centerText, caption }: Props) {
  const tick = typeof target === "number" ? at(target, min, max) : null;
  const tickIn = typeof target === "number" ? [CX + (R - 14) * ((tick![0] - CX) / R), CY + (R - 14) * ((tick![1] - CY) / R)] : null;
  return (
    <figure className="mx-auto w-full max-w-[18rem]">
      <svg viewBox="0 0 200 118" role="img" aria-label={title} className="h-auto w-full">
        <title>{title}</title>
        <path d={arc(min, max, min, max)} fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="16" strokeLinecap="round" />
        {range && (
          <path d={arc(range[0], Math.max(range[1], range[0] + (max - min) / 100), min, max)} fill="none" stroke={bandColor} strokeWidth="16" strokeLinecap="round" />
        )}
        {tick && tickIn && (
          <line x1={tick[0] + (tick[0] - CX) * 0.14} y1={tick[1] + (tick[1] - CY) * 0.14} x2={tickIn[0]} y2={tickIn[1]} stroke={targetColor} strokeWidth="3" strokeLinecap="round" />
        )}
        <text x={CX} y={CY - 18} textAnchor="middle" className="fill-current" style={{ fontSize: 22, fontWeight: 700 }}>
          {centerText}
        </text>
        <text x={CX - R} y={CY + 16} textAnchor="middle" className="fill-current" style={{ fontSize: 9, opacity: 0.7 }}>
          {min}
        </text>
        <text x={CX + R} y={CY + 16} textAnchor="middle" className="fill-current" style={{ fontSize: 9, opacity: 0.7 }}>
          {max}
        </text>
      </svg>
      {caption && <figcaption className="-mt-1 text-center text-xs text-almi-text-muted">{caption}</figcaption>}
    </figure>
  );
}
