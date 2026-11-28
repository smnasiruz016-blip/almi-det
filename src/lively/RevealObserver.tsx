"use client";

// Lively UI kit · the ONE observer behind every `.lv-reveal` (see Reveal.tsx). Mount it once in the root layout. It re-scans after each
// client navigation (the pathname changes) so new pages animate too.

import { usePathname } from "next/navigation";
import { useEffect } from "react";

export function RevealObserver() {
  const path = usePathname();
  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>(".lv-reveal:not([data-lv-shown])")];
    if (!els.length) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      for (const el of els) el.setAttribute("data-lv-shown", "");
      return;
    }
    const fold = window.innerHeight * 0.92;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.setAttribute("data-lv-shown", "");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    // read every position first, then write (one layout pass, not one per element)
    const below = els.map((el) => el.getBoundingClientRect().top >= fold);
    els.forEach((el, i) => {
      if (!below[i]) el.setAttribute("data-lv-shown", "");
      else {
        el.setAttribute("data-lv-armed", "");
        io.observe(el);
      }
    });
    return () => io.disconnect();
  }, [path]);
  return null;
}
