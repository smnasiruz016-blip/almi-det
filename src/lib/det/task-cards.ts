// RR-419 · the task cards the home page and the dashboard show, built from the
// registry and the official facts — one place, so both pages say the same.

import { DET_TASKS, TASK_ORDER } from "@/lib/det/registry";
import { OFFICIAL_FACTS } from "@/lib/det/official-facts";
import type { TaskCard } from "@/components/det/TaskTabs";

export function taskCards(tagFor?: (t: (typeof DET_TASKS)[keyof typeof DET_TASKS]) => string | undefined): TaskCard[] {
  return TASK_ORDER.filter((t) => DET_TASKS[t].live).map((t) => {
    const d = DET_TASKS[t];
    const f = OFFICIAL_FACTS[t];
    return {
      slug: d.slug,
      label: d.label,
      blurb: d.blurb,
      tab: d.extraPractice ? "EXTRA" : d.skill,
      facts: d.extraPractice || !f ? null : { time: f.time, prep: f.prep, perTest: f.perTest, subscore: f.subscore },
      tag: tagFor?.(d),
    };
  });
}
