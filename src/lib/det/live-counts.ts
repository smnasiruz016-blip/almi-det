// RR-476 · how many items are live, counted from the database and never written by hand. An item kept as extra practice under another
// task's type (src/lib/det/variants.ts) is counted under its own name. Null when the database cannot be read (a build without one): the
// pages then show no number instead of a guess.

import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { DET_TASKS } from "@/lib/det/registry";
import { VARIANT_TASKS } from "@/lib/det/variants";

export type LiveCounts = { bySlug: Record<string, number>; total: number };

async function count(): Promise<LiveCounts> {
  const groups = await prisma.detItem.groupBy({ by: ["taskType"], where: { active: true }, _count: { _all: true } });
  const bySlug: Record<string, number> = {};
  let total = 0;
  for (const g of groups) {
    bySlug[DET_TASKS[g.taskType].slug] = g._count._all;
    total += g._count._all;
  }
  for (const v of VARIANT_TASKS) {
    const n = await prisma.detItem.count({ where: { taskType: v.taskType, active: true, payload: { path: ["variant"], equals: v.variant } } });
    bySlug[v.slug] = n;
    bySlug[DET_TASKS[v.taskType].slug] = (bySlug[DET_TASKS[v.taskType].slug] ?? 0) - n;
  }
  return { bySlug, total };
}

const cached = unstable_cache(count, ["det-live-counts-v1"], { revalidate: 3600 });

export async function liveCounts(): Promise<LiveCounts | null> {
  try {
    return await cached();
  } catch {
    return null;
  }
}
