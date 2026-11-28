"use client";

// RR-419 (design addendum) · the hero's changing word: a short loop through the
// four DET skills. With prefers-reduced-motion it never changes (it shows
// "all four skills", no timer runs) — nothing moves.
//
// The full list is always in the accessible name, so a screen reader hears all
// four once instead of a word that changes under it.

import { useEffect, useState } from "react";

const SKILLS = ["Listening", "Speaking", "Reading", "Writing"] as const;

export function SkillLoop({ className = "" }: { className?: string }) {
  const [i, setI] = useState(-1); // -1 = the static text (server render, reduced motion)

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;
    setI(0);
    const id = window.setInterval(() => setI((n) => (n + 1) % SKILLS.length), 2200);
    const stop = () => {
      if (mq.matches) {
        window.clearInterval(id);
        setI(-1);
      }
    };
    mq.addEventListener("change", stop);
    return () => {
      window.clearInterval(id);
      mq.removeEventListener("change", stop);
    };
  }, []);

  return (
    <span className={className} aria-label="Listening, Speaking, Reading and Writing">
      <span aria-hidden>{i < 0 ? "all four skills" : SKILLS[i]}</span>
    </span>
  );
}
