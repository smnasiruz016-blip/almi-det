// RR-476 · the learner's own word list: the words they missed in Read and Select, Fill in the Blanks, Read and Complete and Listen and
// Type, worked out again from their saved answers with the ordinary scorers. Nothing new is stored and no AI is asked. A word leaves the
// list once they get it right in a later answer. Pure.

import type { DetTaskType } from "@prisma/client";
import { readRasRun, scoreRasRun } from "@/lib/det/tasks/read-and-select-run";
import { readAndCompletePayloadSchema, readAndCompleteResponseSchema, scoreReadAndComplete } from "@/lib/det/tasks/read-and-complete";

export const WORD_TASKS: DetTaskType[] = ["READ_AND_SELECT", "FILL_IN_THE_BLANKS", "READ_AND_COMPLETE"];

export type MissedWord = { word: string; kind: "real" | "invented"; times: number };
export type WordAttempt = { taskType: DetTaskType; response: unknown; payload: unknown };

/** `attempts`: the learner's scored answers, OLDEST FIRST. The result lists the most recently missed words first. */
export function missedWords(attempts: readonly WordAttempt[]): MissedWord[] {
  const list = new Map<string, MissedWord>();
  const saw = (raw: string, kind: MissedWord["kind"], right: boolean) => {
    const word = raw.trim();
    if (!/^[A-Za-z][A-Za-z'-]{2,}$/.test(word)) return;
    const key = word.toLowerCase();
    const had = list.get(key);
    list.delete(key);
    if (!right) list.set(key, { word: key, kind, times: (had?.times ?? 0) + 1 });
  };
  for (const a of attempts) {
    if (a.taskType === "READ_AND_SELECT") {
      const run = readRasRun(a.response);
      if (run) for (const w of scoreRasRun(run).detail.words) saw(w.text, w.real ? "real" : "invented", w.correct);
      continue;
    }
    const p = readAndCompletePayloadSchema.safeParse(a.payload);
    const r = readAndCompleteResponseSchema.safeParse(a.response);
    if (!p.success || !r.success) continue;
    for (const b of scoreReadAndComplete(p.data, r.data).detail.blanks) saw(`${b.visiblePrefix}${b.missingLetters}`, "real", b.correct);
  }
  return [...list.values()].reverse();
}
