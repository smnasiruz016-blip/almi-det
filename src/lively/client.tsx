"use client";

// Lively UI kit · the small client pieces: the sticky mobile CTA, the welcome banner (reads the learner's own target from this
// browser), and the rotating word. Product-neutral: copy and keys come in as props.

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "./icons";

/** Mobile-only bar fixed to the bottom of PUBLIC pages, for visitors who are NOT signed in (the server passes `show`). */
export function StickyCta({ show, text, cta, href }: { show: boolean; text: string; cta: string; href: string }) {
  if (!show) return null;
  return (
    <>
      <div aria-hidden className="lv-sticky-spacer" />
      <div className="lv-sticky-cta">
        <div className="mx-auto flex max-w-md items-center justify-between gap-3">
          <p className="min-w-0 text-sm font-semibold">{text}</p>
          <Link href={href} className="lv-btn lv-btn-primary lv-btn-sm flex-shrink-0">{cta}</Link>
        </div>
      </div>
    </>
  );
}

export const TARGET_EVENT = "lv-target-changed";
type Target = { score: number; date: string };

function read(key: string): Target | null {
  try {
    const t = JSON.parse(window.localStorage.getItem(key) ?? "null") as Partial<Target> | null;
    return t && typeof t.score === "number" && typeof t.date === "string" ? { score: t.score, date: t.date } : null;
  } catch {
    return null;
  }
}
function daysLeft(iso: string): number | null {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((d.getTime() - today.getTime()) / 86_400_000);
}

/**
 * A coloured welcome banner: the learner's first name, their target score and the days left to their test date — ONLY from what they
 * entered (this browser's saved target). With none, a friendly prompt to set one. Never an invented number.
 */
export function WelcomeBanner({ firstName, storageKey, setTargetHref, children }: { firstName: string | null; storageKey: string; setTargetHref: string; children?: React.ReactNode }) {
  const [t, setT] = useState<Target | null>(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const sync = () => { setT(read(storageKey)); setLoaded(true); };
    sync();
    window.addEventListener(TARGET_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener(TARGET_EVENT, sync); window.removeEventListener("storage", sync); };
  }, [storageKey]);
  const left = t ? daysLeft(t.date) : null;
  return (
    <section className="lv-tone-deep relative overflow-hidden rounded-[1.75rem] px-6 py-8 sm:px-10">
      <svg aria-hidden className="pointer-events-none absolute -right-10 -top-16 h-64 w-64" viewBox="0 0 200 200">
        <circle cx="100" cy="100" r="100" fill="var(--lv-deep-2)" />
        <circle cx="140" cy="150" r="46" fill="var(--lv-brand)" opacity="0.35" />
      </svg>
      <div className="relative">
        <p className="lv-eyebrow lv-accent-text">Your practice</p>
        <h1 className="lv-h2 mt-2">{firstName ? `Welcome back, ${firstName}!` : "Welcome back!"}</h1>
        <div className="mt-5 flex flex-wrap items-center gap-3" aria-live="polite">
          {!loaded ? (
            <span className="lv-muted text-base">&nbsp;</span>
          ) : t ? (
            <>
              <span className="lv-chip" style={{ background: "var(--lv-brand)", color: "var(--lv-on-brand)" }}>
                <Icon.Target size={18} /> Target {t.score}
              </span>
              {left !== null && (
                <span className="lv-chip" style={{ background: "var(--lv-deep-2)", color: "var(--lv-on-deep)" }}>
                  <Icon.Calendar size={18} /> {left > 0 ? `${left} day${left === 1 ? "" : "s"} to your test` : left === 0 ? "Your test is today" : "Your test date has passed"}
                </span>
              )}
            </>
          ) : (
            <a href={setTargetHref} className="lv-chip" style={{ background: "var(--lv-brand)", color: "var(--lv-on-brand)" }}>
              <Icon.Target size={18} /> Set your target score and test date
            </a>
          )}
        </div>
        {children && <div className="lv-muted mt-4 max-w-2xl text-base">{children}</div>}
      </div>
    </section>
  );
}

/** The rotating word (it cycles through `words`; with reduced motion it shows `still` and never changes). */
export function RotatingWord({ words, still, label, className = "" }: { words: readonly string[]; still: string; label: string; className?: string }) {
  const [i, setI] = useState(-1);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;
    setI(0);
    const id = window.setInterval(() => setI((n) => (n + 1) % words.length), 2200);
    const stop = () => { if (mq.matches) { window.clearInterval(id); setI(-1); } };
    mq.addEventListener("change", stop);
    return () => { window.clearInterval(id); mq.removeEventListener("change", stop); };
  }, [words.length]);
  return (
    <span className={className}>
      <span className="sr-only">{label}</span>
      <span aria-hidden key={i} className={i < 0 ? "" : "lv-word-in"}>{i < 0 ? still : words[i]}</span>
    </span>
  );
}
