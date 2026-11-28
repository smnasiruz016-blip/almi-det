"use client";

// RR-419 (design addendum) · the DET task types as tabs by skill, one card per
// task with the OFFICIAL time, preparation time, number per test and subscore
// (DET Question Guide 2026), and a Practice button. A last tab, "Extra
// practice", holds the two task types that are not in the 2026 test.
//
// Used on the public home page and on the practice dashboard. Data comes in as
// plain props (built on the server from the registry), so this file holds no
// facts of its own.

import Link from "next/link";
import { useId, useState } from "react";

export type TaskTabKey = "READING" | "LISTENING" | "WRITING" | "SPEAKING" | "EXTRA";

export type TaskCard = {
  slug: string;
  label: string;
  blurb: string;
  tab: TaskTabKey;
  facts: { time: string; prep: string; perTest: string; subscore: string } | null;
  /** e.g. "Auto-marked · Free" (dashboard only) */
  tag?: string;
};

const TABS: { key: TaskTabKey; label: string; tint: string; ink: string; active: string }[] = [
  { key: "READING", label: "Reading", tint: "bg-skill-reading", ink: "text-skill-reading-ink", active: "bg-skill-reading-mark" },
  { key: "LISTENING", label: "Listening", tint: "bg-skill-listening", ink: "text-skill-listening-ink", active: "bg-skill-listening-mark" },
  { key: "WRITING", label: "Writing", tint: "bg-skill-writing", ink: "text-skill-writing-ink", active: "bg-skill-writing-mark" },
  { key: "SPEAKING", label: "Speaking", tint: "bg-skill-speaking", ink: "text-skill-speaking-ink", active: "bg-skill-speaking-mark" },
  { key: "EXTRA", label: "Extra practice", tint: "bg-almi-bg-peach", ink: "text-almi-ink", active: "bg-almi-ink" },
];

export function TaskTabs({ cards, initial = "READING" }: { cards: TaskCard[]; initial?: TaskTabKey }) {
  const [tab, setTab] = useState<TaskTabKey>(initial);
  const base = useId();
  const current = TABS.find((t) => t.key === tab)!;
  const shown = cards.filter((c) => c.tab === tab);

  return (
    <div>
      <div role="tablist" aria-label="Task types by skill" className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const on = t.key === tab;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              id={`${base}-tab-${t.key}`}
              aria-selected={on}
              aria-controls={`${base}-panel`}
              onClick={() => setTab(t.key)}
              className={`min-h-[44px] rounded-full px-4 text-sm font-semibold transition-colors motion-reduce:transition-none ${
                on ? `${t.active} text-white` : `${t.tint} ${t.ink} hover:brightness-95`
              }`}
            >
              {t.label}
              <span className="ml-1.5 text-xs opacity-80">{cards.filter((c) => c.tab === t.key).length}</span>
            </button>
          );
        })}
      </div>

      <div role="tabpanel" id={`${base}-panel`} aria-labelledby={`${base}-tab-${tab}`} className="mt-6">
        {tab === "EXTRA" && (
          <p className="mb-4 text-sm text-almi-text">
            These two are not part of the 2026 Duolingo English Test. They stay here as extra speaking practice and never
            appear in a full-length practice test.
          </p>
        )}
        <ul className="grid gap-4 md:grid-cols-2">
          {shown.map((c) => (
            <li key={c.slug} className={`flex h-full flex-col rounded-2xl border border-almi-bg-peach bg-almi-paper p-5`}>
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-lg font-semibold text-almi-ink">{c.label}</h3>
                {c.tag && <span className="text-right text-xs text-almi-text-muted">{c.tag}</span>}
              </div>
              <p className="mt-2 flex-1 text-sm text-almi-text">{c.blurb}</p>
              {c.facts ? (
                <dl className={`mt-4 grid grid-cols-2 gap-x-3 gap-y-2 rounded-xl ${current.tint} p-3 text-xs`}>
                  <div>
                    <dt className={`font-semibold ${current.ink}`}>Time</dt>
                    <dd className="text-almi-ink">{c.facts.time}</dd>
                  </div>
                  <div>
                    <dt className={`font-semibold ${current.ink}`}>Preparation</dt>
                    <dd className="text-almi-ink">{c.facts.prep}</dd>
                  </div>
                  <div>
                    <dt className={`font-semibold ${current.ink}`}>In one test</dt>
                    <dd className="text-almi-ink">{c.facts.perTest}</dd>
                  </div>
                  <div>
                    <dt className={`font-semibold ${current.ink}`}>Subscore</dt>
                    <dd className="text-almi-ink">{c.facts.subscore}</dd>
                  </div>
                </dl>
              ) : (
                <p className="mt-4 rounded-xl bg-almi-bg-peach p-3 text-xs text-almi-ink">Extra practice · not in the 2026 test</p>
              )}
              <Link
                href={`/practice/${c.slug}`}
                className="mt-4 inline-flex min-h-[44px] items-center justify-center self-start rounded-full bg-almi-coral px-5 text-sm font-semibold text-almi-ink hover:bg-almi-coral-deep"
              >
                Practice
              </Link>
            </li>
          ))}
        </ul>
        {tab !== "EXTRA" && (
          <p className="mt-4 text-xs text-almi-text-muted">Times and counts: DET Question Guide (2026).</p>
        )}
      </div>
    </div>
  );
}
