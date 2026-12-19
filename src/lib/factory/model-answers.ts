/**
 * RR-401 · the factory's model answers, as the importer wrote them (src/content/factory/det-model-answers.json). Server-only reader for
 * the result view. Content is shown exactly as written; never edited here.
 *
 * Only a READY item is ever returned: an image-pending or audio-pending item is hidden (it is not in the bank either), so a learner
 * never meets a task, or its model answers, without the image or audio it needs.
 *
 * RR-419 (DET-01): answers for a LIVE item are matched by that item's id (liveItemId), so they cannot drift to another item that shares
 * a title. Items without a live id (Pack 1, seeded by the factory) are matched by task type and title, as before.
 */
import data from "@/content/factory/det-model-answers.json";
import rr476 from "@/content/rr476/models.json"; // RR-476: the December 2026 items, every one matched by its own id
import type { ModelData, ModelItem } from "./import";

export const MODEL_DATA = data as unknown as ModelData;

export function modelAnswersFor(taskType: string, title: string, itemId?: string): ModelItem | null {
  const ready = [...MODEL_DATA.items, ...(rr476 as unknown as ModelData).items].filter((i) => i.status === "ready");
  if (itemId) {
    const byId = ready.find((i) => i.liveItemId === itemId);
    if (byId) return byId.taskType === taskType ? byId : null;
  }
  return ready.find((i) => !i.liveItemId && i.taskType === taskType && i.title === title) ?? null;
}
