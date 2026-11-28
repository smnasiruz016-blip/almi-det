/**
 * Lively UI kit (RR-421) · every text-on-background pair the kit paints, with the CSS variable names, so the contrast gate
 * (scripts/gates/lively-contrast.mjs) can check WCAG AA from the product's theme file. A product that changes its theme is checked
 * automatically; a new pair used in a component must be added here.
 */
export const LIVELY_PAIRS: { fg: string; bg: string; large?: boolean; where: string }[] = [
  { fg: "--lv-on-deep", bg: "--lv-deep", where: "hero and deep-section text" },
  { fg: "--lv-on-deep-muted", bg: "--lv-deep", where: "secondary text on the deep background" },
  { fg: "--lv-brand", bg: "--lv-deep", where: "accent word and highlights on the deep background" },
  { fg: "--lv-on-deep", bg: "--lv-deep-2", where: "cards on the deep background" },
  { fg: "--lv-on-brand", bg: "--lv-brand", where: "primary buttons and brand sections" },
  { fg: "--lv-on-brand", bg: "--lv-brand-strong", where: "primary button hover" },
  { fg: "--lv-ink", bg: "--lv-soft", where: "headings on soft sections" },
  { fg: "--lv-text", bg: "--lv-soft", where: "body on soft sections" },
  { fg: "--lv-text-muted", bg: "--lv-soft", where: "muted text on soft sections" },
  { fg: "--lv-brand-ink", bg: "--lv-soft", where: "brand-coloured text on soft sections" },
  { fg: "--lv-ink", bg: "--lv-paper", where: "headings on white cards" },
  { fg: "--lv-text", bg: "--lv-paper", where: "body on white cards" },
  { fg: "--lv-text-muted", bg: "--lv-paper", where: "muted text on white cards" },
  { fg: "--lv-brand-ink", bg: "--lv-paper", where: "brand-coloured text on white" },
  { fg: "--lv-on-deep", bg: "--lv-deep", where: "sticky CTA bar text" },
];
