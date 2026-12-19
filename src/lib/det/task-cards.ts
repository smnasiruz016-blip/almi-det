// RR-419 · the task cards the home page and the dashboard show, built from the
// registry and the official facts — one place, so both pages say the same.

import { DET_TASKS, TASK_ORDER } from "@/lib/det/registry";
import { OFFICIAL_FACTS } from "@/lib/det/official-facts";
import { VARIANT_TASKS } from "@/lib/det/variants";
import type { TaskCard } from "@/components/det/TaskTabs";

/** `counts`: live items per page (src/lib/det/live-counts.ts). Read and Select's items are word sets, so it gives no number there. */
export function taskCards(
  tagFor?: (t: (typeof DET_TASKS)[keyof typeof DET_TASKS]) => string | undefined,
  opts: { counts?: Record<string, number> | null; hrefFor?: (t: (typeof DET_TASKS)[keyof typeof DET_TASKS]) => string | undefined } = {},
): TaskCard[] {
  const official: TaskCard[] = TASK_ORDER.filter((t) => DET_TASKS[t].live).map((t) => {
    const d = DET_TASKS[t];
    const f = OFFICIAL_FACTS[t];
    return {
      slug: d.slug,
      label: d.label,
      blurb: d.blurb,
      tab: d.extraPractice ? "EXTRA" : d.skill,
      facts: d.extraPractice || !f ? null : { time: f.time, prep: f.prep, perTest: f.perTest, subscore: f.subscore },
      tag: tagFor?.(d),
      count: opts.counts?.[d.slug] || undefined,
      href: opts.hrefFor?.(d),
    };
  });
  // RR-476: Read, Then Write, shown only once its items are live, always as extra practice in a retired format
  const kept: TaskCard[] = VARIANT_TASKS.filter((v) => (opts.counts?.[v.slug] ?? 0) > 0).map((v) => ({
    slug: v.slug,
    label: v.label,
    blurb: v.blurb,
    tab: "EXTRA" as const,
    facts: null,
    tag: tagFor?.(v),
    count: opts.counts?.[v.slug],
    extraNote: v.retiredLabel,
  }));
  return [...official, ...kept];
}
