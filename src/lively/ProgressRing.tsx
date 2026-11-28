"use client";

// Lively UI kit · a progress ring for a REAL count (value of max). It fills when it comes into view; reduced motion draws it in place.
import { useEffect, useRef, useState } from "react";

export function ProgressRing({ value, max, label, sub, color = "var(--lv-brand)", size = 132 }: { value: number; max: number; label: string; sub?: string; color?: string; size?: number }) {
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
  const r = 52, c = 2 * Math.PI * r;
  const frac = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  return (
    <div className="flex items-center gap-4">
      <svg ref={ref} viewBox="0 0 132 132" width={size} height={size} role="img" aria-label={`${label}: ${value} of ${max}`} className="flex-shrink-0">
        <circle cx="66" cy="66" r={r} fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="14" />
        <circle cx="66" cy="66" r={r} fill="none" stroke={color} strokeWidth="14" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={shown ? c * (1 - frac) : c} transform="rotate(-90 66 66)" className="lv-fill" />
        <text x="66" y="64" textAnchor="middle" fill="currentColor" style={{ fontSize: 28, fontWeight: 800 }}>{value}</text>
        <text x="66" y="84" textAnchor="middle" fill="currentColor" style={{ fontSize: 12, opacity: 0.75 }}>of {max}</text>
      </svg>
      <div className="min-w-0">
        <p className="text-base font-bold">{label}</p>
        {sub && <p className="mt-1 text-sm opacity-85">{sub}</p>}
      </div>
    </div>
  );
}
