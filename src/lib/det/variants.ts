// RR-476 · an item kept for extra practice under another task's type. Read, Then Write is not a task of the 2026 Duolingo English Test; its items are
// stored with the Writing Sample type (same steps: read, plan, write; no database change) and carry payload.variant.
//
// The rule, in one place: an item with a variant is NEVER served, counted or put in a mock as its stored type. It has its own page, its
// own name and the label "Extra practice: retired format".

import type { DetTaskType } from "@prisma/client";
import { DET_TASKS, type TaskDef } from "@/lib/det/registry";

export const READ_THEN_WRITE = "read-then-write";
export const RETIRED_LABEL = "Extra practice: retired format";

export type VariantDef = TaskDef & { variant: string; retiredLabel: string };

export const VARIANT_TASKS: readonly VariantDef[] = [
  {
    ...DET_TASKS.WRITING_SAMPLE,
    slug: "read-then-write",
    label: "Read, Then Write",
    variant: READ_THEN_WRITE,
    extraPractice: true,
    retiredLabel: RETIRED_LABEL,
    blurb:
      "Extra practice: retired format. Read, Then Write is not in the 2026 test; Interactive Writing is the task to prepare for. Answering one question in 5 minutes is still good writing practice.",
  },
];

/** The variant an item's payload carries, or null for an ordinary item. */
export function variantOf(payload: unknown): string | null {
  const v = (payload as { variant?: unknown } | null | undefined)?.variant;
  return typeof v === "string" && v ? v : null;
}

export function variantBySlug(slug: string): VariantDef | undefined {
  return VARIANT_TASKS.find((v) => v.slug === slug);
}

/** The name, label and page of an item as the learner must see it. */
export function defForItem(taskType: DetTaskType, payload: unknown): TaskDef | VariantDef {
  const v = variantOf(payload);
  return VARIANT_TASKS.find((d) => d.taskType === taskType && d.variant === v) ?? DET_TASKS[taskType];
}
