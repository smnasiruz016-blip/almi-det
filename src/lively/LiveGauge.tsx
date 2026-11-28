"use client";

// Lively UI kit · a half-circle gauge that shows a RANGE (never one exact number). On scroll into view the band sweeps from the left
// end to its range; with reduced motion it is simply drawn in place. Everything (bounds, colours, labels) comes in as props.

import { useEffect, useRef, useState } from "react";

const R = 80, CX = 100, CY = 100, LEN = Math.PI * R;

export function LiveGauge({
  min,
  max,
  range,
  target,
  bandColor = "var(--lv-brand)",
  trackColor = "currentColor",
  targetColor = "currentColor",
  title,
  centerText,
  caption,
  className = "",
}: {
  min: number;
  max: number;
  range: readonly [number, number] | null;
  target?: number | null;
  bandColor?: string;
  trackColor?: string;
  targetColor?: string;
  title: string;
  centerText: string;
  caption?: string;
  className?: string;
}) {
  const ref = useRef<SVGSVGElement | null>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return setShown(true);
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setShown(true); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const f = (v: number) => Math.min(1, Math.max(0, (v - min) / (max - min)));
  // the band is a dash on the full arc: offset = start; its length grows from 0 to the range width when the gauge is seen
  const a = range ? f(range[0]) : 0, b = range ? Math.max(f(range[1]), a + 0.01) : 0;
  const tick = typeof target === "number" ? f(target) : null;
  const pt = (t: number, r: number) => [CX + r * Math.cos(Math.PI * (1 - t)), CY - r * Math.sin(Math.PI * (1 - t))];
  const arc = `M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}`;
  return (
    <figure className={`mx-auto w-full max-w-[19rem] ${className}`}>
      <svg ref={ref} viewBox="0 0 200 120" role="img" aria-label={title} className="h-auto w-full">
        <title>{title}</title>
        <path d={arc} fill="none" stroke={trackColor} strokeOpacity="0.14" strokeWidth="18" strokeLinecap="round" />
        {range && (
          <path
            d={arc}
            fill="none"
            stroke={bandColor}
            strokeWidth="18"
            strokeLinecap="round"
            pathLength={LEN}
            strokeDasharray={shown ? `${(b - a) * LEN} ${LEN}` : `0.001 ${LEN}`}
            strokeDashoffset={-a * LEN}
            className="lv-fill"
          />
        )}
        {tick !== null && (() => {
          const [x1, y1] = pt(tick, R + 13), [x2, y2] = pt(tick, R - 13);
          return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={targetColor} strokeWidth="3.5" strokeLinecap="round" />;
        })()}
        <text x={CX} y={CY - 16} textAnchor="middle" fill="currentColor" style={{ fontSize: 26, fontWeight: 800 }}>{centerText}</text>
        <text x={CX - R} y={CY + 18} textAnchor="middle" fill="currentColor" style={{ fontSize: 10, opacity: 0.75 }}>{min}</text>
        <text x={CX + R} y={CY + 18} textAnchor="middle" fill="currentColor" style={{ fontSize: 10, opacity: 0.75 }}>{max}</text>
      </svg>
      {caption && <figcaption className="-mt-1 text-center text-xs font-semibold opacity-80">{caption}</figcaption>}
    </figure>
  );
}
