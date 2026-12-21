// RR-495 · bring 11 live RR-476 items in line with the corrected pack. UPDATE, not create: it needs the owner's GREEN.
//   rr476-ir-02/04/06/12  the "Why" line named an option by its place ("the first title"), but the build reorders the options:
//                         in ir-04, ir-06 and ir-12 the right answer is the 2nd, 3rd and 4th option. Now it is named by its words.
//   rr476-ir-30, ir-41    "Name one sign / place" had 3 and 2 right spans, the key only one: the question now has one answer.
//   rr476-ir-31           gap 1 distractor "calm" was right too ("The wind had dropped"): now "cheap".
//   rr476-il-14, il-15    the model summary gave the learner a gender ("his", "He"): now neutral.
//   rr476-rac-07, rac-17  "recog"+4: "recognise" (British) is now accepted with "recognize".
// The rows are compared by content: each live payload must equal scripts/rr495/before.json (what the RR-476 insert wrote).
// A row that differs in any way is left alone and listed. No clip changes (the gate shows the clips are identical).
//   npx tsx scripts/rr495/fix-rows.mts                                              dry run: reads, prints, writes nothing
//   ALLOW_PROD_WRITE=1 npx tsx scripts/rr495/fix-rows.mts --confirm <backup.json>   backup of the 11 rows, update, read back
import { isDeepStrictEqual } from "node:util";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { Prisma, PrismaClient } from "@prisma/client";
import { built } from "../rr476/jobs";

export const BEFORE = JSON.parse(readFileSync(join(import.meta.dirname, "before.json"), "utf8")) as Record<string, unknown>;
export const IDS = Object.keys(BEFORE);

/** What each of the 11 rows must become: the payload the corrected pack builds. */
export function after(): Record<string, unknown> {
  const rows = built().rows;
  return Object.fromEntries(IDS.map((id) => [id, rows.find((r) => r.id === id)!.payload]));
}

async function main() {
  const write = process.argv.includes("--confirm") && process.env.ALLOW_PROD_WRITE === "1";
  const backup = process.argv.slice(2).find((a) => a.endsWith(".json"));
  if (write && !backup) throw new Error("a write needs a backup file name (…/before.json)");
  const next = after();
  const db = new PrismaClient();
  try {
    const live = await db.detItem.findMany({ where: { id: { in: IDS } } });
    const plan: string[] = [];
    for (const id of IDS) {
      const row = live.find((r) => r.id === id);
      if (!row) { console.log(id, "NOT IN THE BANK: left alone"); continue; }
      if (isDeepStrictEqual(row.payload, next[id])) { console.log(id, "already right"); continue; }
      if (!isDeepStrictEqual(row.payload, BEFORE[id])) { console.log(id, "DIFFERENT from what RR-476 wrote: left alone"); continue; }
      console.log(id, "will be updated");
      plan.push(id);
    }
    console.log(`${plan.length} of ${IDS.length} row(s) to update${write ? "" : " (dry run: nothing written)"}`);
    if (!write || plan.length === 0) return;
    writeFileSync(backup!, JSON.stringify(live, null, 1));
    await db.$transaction(plan.map((id) => db.detItem.update({ where: { id }, data: { payload: next[id] as Prisma.InputJsonValue } })));
    const back = await db.detItem.findMany({ where: { id: { in: plan } } });
    const ok = plan.filter((id) => isDeepStrictEqual(back.find((b) => b.id === id)?.payload, next[id])).length;
    console.log(`read back: ${ok}/${plan.length} identical (compared by content)`);
    if (ok !== plan.length) process.exitCode = 1;
  } finally {
    await db.$disconnect();
  }
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("scripts/rr495/fix-rows.mts")) void main();
