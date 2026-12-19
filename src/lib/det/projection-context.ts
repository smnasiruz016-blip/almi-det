// RR-419 · what the render seam and the stage route need besides the item itself, loaded in ONE place so a page reload and a step
// response are built from the same things: the item's pre-rendered clips (for the types that play audio) and, for Read and Select,
// the server-only word pool (every active item's words, keys included; it never leaves the server).
import type { DetTaskType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { stageDriverFor, stagedNeedsAudio } from "@/lib/det/staged-drivers";
import { poolFromItems, type PoolWord } from "@/lib/det/tasks/read-and-select-run";

export async function loadAudio(taskType: DetTaskType, itemId: string): Promise<Record<number, string>> {
  const audio: Record<number, string> = {};
  if (!stagedNeedsAudio(taskType)) return audio;
  const rows = await prisma.detItemAudio.findMany({ where: { itemId }, select: { seg: true, audioUrl: true } });
  for (const r of rows) if (r.audioUrl) audio[r.seg] = r.audioUrl;
  return audio;
}

// RR-476: the word pool is read for every word answered, now by visitors too. One copy per server for 10 minutes instead of a read of the
// whole bank per word. It holds words only (no learner data) and never leaves the server.
const POOL_MS = 10 * 60_000;
const pools = new Map<DetTaskType, { at: number; pool: PoolWord[] }>();

export async function loadPool(taskType: DetTaskType): Promise<PoolWord[] | undefined> {
  if (!stageDriverFor(taskType)?.needsPool) return undefined;
  const kept = pools.get(taskType);
  if (kept && Date.now() - kept.at < POOL_MS) return kept.pool;
  const items = await prisma.detItem.findMany({ where: { taskType, active: true }, select: { id: true, difficulty: true, payload: true } });
  const pool = poolFromItems(items);
  if (pool.length) pools.set(taskType, { at: Date.now(), pool });
  return pool;
}
