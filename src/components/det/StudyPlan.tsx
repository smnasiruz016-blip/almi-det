"use client";

// RR-476 · the study plan on the dashboard (src/lib/det/study-plan.ts): the next seven days, from the learner's ranges and the test date
// they set in the target box. The date stays in this browser.

import { useEffect, useState } from "react";
import Link from "next/link";
import { studyPlan } from "@/lib/det/study-plan";
import { SKILL_STYLE } from "@/lib/det/skill-style";
import { SUBSCORE_LABEL, type SubscoreEstimate } from "@/lib/det/types";

function daysLeftFrom(key: string): number | null {
  try {
    const t = JSON.parse(window.localStorage.getItem(key) ?? "null") as { date?: unknown } | null;
    if (!t || typeof t.date !== "string") return null;
    const d = new Date(`${t.date}T00:00:00`);
    if (Number.isNaN(d.getTime())) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const n = Math.round((d.getTime() - today.getTime()) / 86_400_000);
    return n < 0 ? null : n;
  } catch {
    return null;
  }
}

const dayName = (offset: number) => {
  if (offset === 0) return "Today";
  if (offset === 1) return "Tomorrow";
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toLocaleDateString("en-US", { weekday: "long" });
};

export function StudyPlan({ storageKey, estimate }: { storageKey: string; estimate: SubscoreEstimate }) {
  const [state, setState] = useState<{ daysLeft: number | null } | null>(null);
  useEffect(() => {
    const sync = () => setState({ daysLeft: daysLeftFrom(storageKey) });
    sync();
    window.addEventListener("lv-target-changed", sync);
    return () => window.removeEventListener("lv-target-changed", sync);
  }, [storageKey]);
  if (!state) return null;
  const days = studyPlan({ estimate, daysLeft: state.daysLeft });
  return (
    <section aria-labelledby="plan-h">
      <h2 id="plan-h" className="lv-h3 lv-ink">Your study plan</h2>
      <p className="lv-muted mt-1 max-w-2xl text-base">
        {state.daysLeft === null
          ? "The next seven days, weakest skill first. Set your test date in the target box and the plan follows it."
          : state.daysLeft === 0
            ? "Your test is today. Rest, check your computer and your ID, and good luck."
            : `${state.daysLeft} ${state.daysLeft === 1 ? "day" : "days"} to your test. Weakest skill first each day.`}
      </p>
      {days.length > 0 && (
        <ol className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {days.map((d) => (
            <li key={d.offset} className="lv-card p-5">
              <p className="text-base font-extrabold text-almi-ink">{dayName(d.offset)}</p>
              {d.kind === "mock" ? (
                <p className="mt-2 text-sm text-almi-text">
                  A timed mock: <Link href="/practice/mock" prefetch={false} className="font-semibold text-almi-ink underline underline-offset-4">choose one</Link>
                </p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {d.tasks.map((t, i) => (
                    <li key={i}>
                      <Link href={`/practice/${t.slug}`} prefetch={false} className="text-sm font-semibold text-almi-ink underline underline-offset-4">{t.label}</Link>{" "}
                      <span className={`text-xs font-semibold ${SKILL_STYLE[t.skill].ink}`}>{SUBSCORE_LABEL[t.skill]}</span>
                    </li>
                  ))}
                </ul>
              )}
              {d.kind === "light" && <p className="mt-2 text-xs text-almi-text-muted">A light day before the test.</p>}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
