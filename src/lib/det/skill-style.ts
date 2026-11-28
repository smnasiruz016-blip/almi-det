// RR-419 (design addendum): the one place that says how each DET skill looks.
// Home page, dashboard and results all read this, so the four tints stay the
// same everywhere. The class names are literal so Tailwind can see them.

import type { SubscoreKey } from "@/lib/det/types";

export type SkillStyle = {
  /** soft fill */
  bg: string;
  /** text on the fill */
  ink: string;
  /** border in the same hue */
  border: string;
  /** a solid mark (gauge band, progress fill) */
  mark: string;
  /** the mark colour as a CSS variable, for SVG */
  markVar: string;
  /** a one-letter badge */
  letter: string;
};

export const SKILL_STYLE: Record<SubscoreKey, SkillStyle> = {
  listening: {
    bg: "bg-skill-listening",
    ink: "text-skill-listening-ink",
    border: "border-skill-listening-mark/40",
    mark: "bg-skill-listening-mark",
    markVar: "var(--color-skill-listening-mark)",
    letter: "L",
  },
  speaking: {
    bg: "bg-skill-speaking",
    ink: "text-skill-speaking-ink",
    border: "border-skill-speaking-mark/40",
    mark: "bg-skill-speaking-mark",
    markVar: "var(--color-skill-speaking-mark)",
    letter: "S",
  },
  reading: {
    bg: "bg-skill-reading",
    ink: "text-skill-reading-ink",
    border: "border-skill-reading-mark/40",
    mark: "bg-skill-reading-mark",
    markVar: "var(--color-skill-reading-mark)",
    letter: "R",
  },
  writing: {
    bg: "bg-skill-writing",
    ink: "text-skill-writing-ink",
    border: "border-skill-writing-mark/40",
    mark: "bg-skill-writing-mark",
    markVar: "var(--color-skill-writing-mark)",
    letter: "W",
  },
};
