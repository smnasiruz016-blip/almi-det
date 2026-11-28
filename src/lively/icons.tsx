// Lively UI kit · original, hand-drawn inline SVG icons (RR-421). No stock art, nothing copied. Decorative by default (aria-hidden);
// the text next to an icon carries the meaning. Colours come from props or currentColor, so a product only changes its tokens.

import type { ReactNode, SVGProps } from "react";

export type SkillKey = "listening" | "speaking" | "reading" | "writing";

/** Big colourful skill icon: a soft disc in the skill colour with the drawing on top. */
export function SkillIcon({ skill, size = 64, color, className = "" }: { skill: SkillKey; size?: number; color: string; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden className={className}>
      <circle cx="32" cy="32" r="30" fill={color} opacity="0.16" />
      <circle cx="32" cy="32" r="22" fill={color} opacity="0.22" />
      <g fill="none" stroke={color} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">{SKILL_DRAWING[skill]}</g>
    </svg>
  );
}

const SKILL_DRAWING: Record<SkillKey, ReactNode> = {
  // headphones
  listening: (
    <>
      <path d="M19 37v-5a13 13 0 0 1 26 0v5" />
      <rect x="15.5" y="35" width="8" height="12" rx="3.5" />
      <rect x="40.5" y="35" width="8" height="12" rx="3.5" />
    </>
  ),
  // microphone with sound arcs
  speaking: (
    <>
      <rect x="26" y="14" width="12" height="22" rx="6" />
      <path d="M20 31a12 12 0 0 0 24 0M32 43v6M26 49h12" />
      <path d="M48 22a10 10 0 0 1 0 12M16 22a10 10 0 0 0 0 12" opacity="0.7" />
    </>
  ),
  // open book
  reading: (
    <>
      <path d="M32 21c-4-3-10-4-15-3v24c5-1 11 0 15 3 4-3 10-4 15-3V18c-5-1-11 0-15 3z" />
      <path d="M32 21v24" />
      <path d="M21 25h6M21 30h6M37 25h6M37 30h6" opacity="0.7" />
    </>
  ),
  // pen writing a line
  writing: (
    <>
      <path d="M38 16l8 8-19 19-10 2 2-10z" />
      <path d="M34 20l8 8" />
      <path d="M16 50h32" opacity="0.7" />
    </>
  ),
};

type Small = SVGProps<SVGSVGElement> & { size?: number };
const base = (size = 22, p: SVGProps<SVGSVGElement>) => ({ viewBox: "0 0 24 24", width: size, height: size, fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true, ...p });

export const Icon = {
  Clock: ({ size, ...p }: Small) => (<svg {...base(size, p)}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>),
  Check: ({ size, ...p }: Small) => (<svg {...base(size, p)}><circle cx="12" cy="12" r="9" /><path d="M8 12.5l2.7 2.7L16 9.8" /></svg>),
  Spark: ({ size, ...p }: Small) => (<svg {...base(size, p)}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18" /></svg>),
  Chart: ({ size, ...p }: Small) => (<svg {...base(size, p)}><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></svg>),
  Shield: ({ size, ...p }: Small) => (<svg {...base(size, p)}><path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z" /><path d="M8.5 12l2.5 2.5 4.5-4.5" /></svg>),
  Wave: ({ size, ...p }: Small) => (<svg {...base(size, p)}><path d="M3 12h2M7 8v8M11 5v14M15 9v6M19 11v2M21 12h0" /></svg>),
  Target: ({ size, ...p }: Small) => (<svg {...base(size, p)}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" fill="currentColor" /></svg>),
  Calendar: ({ size, ...p }: Small) => (<svg {...base(size, p)}><rect x="3.5" y="5" width="17" height="15" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>),
  Pencil: ({ size, ...p }: Small) => (<svg {...base(size, p)}><path d="M14.5 5.5l4 4L8 20H4v-4z" /><path d="M12.5 7.5l4 4" /></svg>),
  Layers: ({ size, ...p }: Small) => (<svg {...base(size, p)}><path d="M12 3l9 5-9 5-9-5z" /><path d="M3 13l9 5 9-5" /></svg>),
  Arrow: ({ size, ...p }: Small) => (<svg {...base(size, p)}><path d="M5 12h14M13 6l6 6-6 6" /></svg>),
  Play: ({ size, ...p }: Small) => (<svg {...base(size, p)}><circle cx="12" cy="12" r="9" /><path d="M10 8.5l5.5 3.5L10 15.5z" fill="currentColor" /></svg>),
};
