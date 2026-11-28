// Lively UI kit · fade/slide an element in when it enters the screen.
//
// `Reveal` is a plain SERVER wrapper: it only renders the element with class `lv-reveal`. ONE small client component, `RevealObserver`
// (mounted once in the root layout), finds every `.lv-reveal` on the page with a single IntersectionObserver. So a page with 30 animated
// cards hydrates one component, not 30 (this is what keeps Total Blocking Time low).
//
// It only HIDES something after hydration and only if it is below the fold: no JavaScript = everything visible, nothing above the fold
// ever flashes, and the largest paint is never delayed. With reduced motion it never arms at all. Children that animate when shown (the
// dotted line, the bars) read the same `data-lv-shown` attribute.

import type { CSSProperties, ElementType, ReactNode } from "react";

export function Reveal({
  as: Tag = "div",
  delay = 0,
  className = "",
  children,
  ...rest
}: { as?: ElementType; delay?: number; className?: string; children: ReactNode } & Record<string, unknown>) {
  return (
    <Tag className={`lv-reveal ${className}`} style={delay ? ({ "--lv-delay": `${delay}ms` } as CSSProperties) : undefined} {...rest}>
      {children}
    </Tag>
  );
}
