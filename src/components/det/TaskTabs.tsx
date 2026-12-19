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
import { Icon, SkillIcon, type SkillKey } from "@/lively/icons";

export type TaskTabKey = "READING" | "LISTENING" | "WRITING" | "SPEAKING" | "EXTRA";

export type TaskCard = {
  slug: string;
  label: string;
  blurb: string;
  tab: TaskTabKey;
  facts: { time: string; prep: string; perTest: string; subscore: string } | null;
  /** e.g. "Auto-marked · Free" (dashboard only) */
  tag?: string;
  /** RR-476: how many items are live (from the database), and where the button goes */
  count?: number;
  href?: string;
  /** RR-476: the note on an extra-practice card */
  extraNote?: string;
};

// RR-421: each tab carries its big skill icon and colour; the panel slides in when the tab changes (lively kit, reduced motion = still).
const TAB_ICON: Partial<Record<TaskTabKey, { skill: SkillKey; color: string }>> = {
  READING: { skill: "reading", color: "var(--lv-skill-reading)" },
  LISTENING: { skill: "listening", color: "var(--lv-skill-listening)" },
  WRITING: { skill: "writing", color: "var(--lv-skill-writing)" },
  SPEAKING: { skill: "speaking", color: "var(--lv-skill-speaking)" },
};

const TABS: { key: TaskTabKey; label: string; tint: string; ink: string; active: string }[] = [
  { key: "READING", label: "Reading", tint: "bg-skill-reading", ink: "text-skill-reading-ink", active: "bg-skill-reading-ink" },
  { key: "LISTENING", label: "Listening", tint: "bg-skill-listening", ink: "text-skill-listening-ink", active: "bg-skill-listening-ink" },
  { key: "WRITING", label: "Writing", tint: "bg-skill-writing", ink: "text-skill-writing-ink", active: "bg-skill-writing-ink" },
  { key: "SPEAKING", label: "Speaking", tint: "bg-skill-speaking", ink: "text-skill-speaking-ink", active: "bg-skill-speaking-ink" },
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
              className={`inline-flex min-h-[52px] items-center gap-2 rounded-full pl-2 pr-5 text-base font-extrabold transition-[transform,background-color] duration-200 motion-reduce:transition-none ${
                on ? `${t.active} text-white shadow-lg sm:-translate-y-0.5` : `${t.tint} ${t.ink} hover:-translate-y-0.5 motion-reduce:hover:translate-y-0`
              }`}
            >
              {TAB_ICON[t.key] ? (
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90"><SkillIcon skill={TAB_ICON[t.key]!.skill} color={TAB_ICON[t.key]!.color} size={34} /></span>
              ) : (
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-almi-ink"><Icon.Spark size={22} /></span>
              )}
              {t.label}
              <span className="ml-1.5 text-xs opacity-80">{cards.filter((c) => c.tab === t.key).length}</span>
            </button>
          );
        })}
      </div>

      <div key={tab} role="tabpanel" id={`${base}-panel`} aria-labelledby={`${base}-tab-${tab}`} className="lv-slide-in mt-8">
        {tab === "EXTRA" && (
          <p className="mb-4 text-sm text-almi-text">
            These are not part of the 2026 Duolingo English Test. They stay here as extra practice and never appear in the mock
            test.
          </p>
        )}
        <ul className="grid gap-4 md:grid-cols-2">
          {shown.map((c) => (
            <li key={c.slug} className="lv-card lv-lift flex h-full flex-col p-6">
              <div className="flex items-start justify-between gap-3">
                <h3 className="flex items-center gap-2 text-xl font-extrabold text-almi-ink">
                  {TAB_ICON[c.tab] ? <SkillIcon skill={TAB_ICON[c.tab]!.skill} color={TAB_ICON[c.tab]!.color} size={40} /> : null}
                  {c.label}
                </h3>
                {c.tag && <span className="text-right text-xs text-almi-text-muted">{c.tag}</span>}
              </div>
              <p className="mt-3 flex-1 text-base text-almi-text">{c.blurb}</p>
              {c.count ? <p className="mt-3 text-sm font-bold text-almi-ink">{c.count} {c.count === 1 ? "item" : "items"} to practice</p> : null}
              {c.facts ? (
                <dl className={`mt-4 grid grid-cols-2 gap-x-3 gap-y-2 rounded-2xl ${current.tint} p-4 text-sm`}>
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
                <p className="mt-4 rounded-xl bg-almi-bg-peach p-3 text-xs text-almi-ink">{c.extraNote ?? "Extra practice · not in the 2026 test"}</p>
              )}
              <Link
                href={c.href ?? `/practice/${c.slug}`}
                className="lv-btn lv-btn-primary lv-btn-sm mt-5 self-start"
              >
                Practice <Icon.Arrow size={18} />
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
