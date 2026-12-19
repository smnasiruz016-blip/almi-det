// RR-476 · put the new items into the bank. CREATE ONLY: no statement here updates or deletes a row.
//   npx tsx scripts/rr476/insert.mts --part=now|after|all                                     dry run: writes nothing
//   ALLOW_PROD_WRITE=1 npx tsx scripts/rr476/insert.mts --part=… --confirm                    the write, then every row is read back
// --part=now    items the code live before RR-476 already shows correctly
// --part=after  items that need the RR-476 code to be live: Interactive Speaking v3, Interactive Listening (no voice for the learner's own
//               lines) and Read, Then Write (the retired-format mark)
// Stops before anything if a content check fails. A row whose id exists is compared: the same → skipped, different → listed, left alone.
import { isDeepStrictEqual } from "node:util";
import { Prisma, PrismaClient, type DetDifficulty, type DetTaskType } from "@prisma/client";
import { rr476Problems } from "../../src/lib/rr476/checks";
import { inputs } from "./inputs";

const arg = (k: string) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3);
const part = arg("part");
if (part !== "now" && part !== "after" && part !== "all") { console.log("say which part: --part=now, --part=after or --part=all"); process.exit(1); }
const write = process.argv.includes("--confirm") && process.env.ALLOW_PROD_WRITE === "1";
const AFTER = new Set(["is", "il", "rtw"]);

const x = inputs();
const problems = rr476Problems(x);
if (problems.length) { console.log(`STOP: ${problems.length} content problem(s), nothing written:\n  ${problems.slice(0, 20).map((p) => `${p.code} ${p.text}`).join("\n  ")}`); process.exit(1); }

const rows = x.built.rows.filter((r) => part === "all" || AFTER.has(r.id.split("-")[1]) === (part === "after"));
const wanted = new Set(rows.map((r) => r.id));
const clips = x.built.clips.filter((c) => wanted.has(c.itemId));
const item = (r: (typeof rows)[number]) => ({ ...r, taskType: r.taskType as DetTaskType, difficulty: r.difficulty as DetDifficulty, payload: r.payload as Prisma.InputJsonValue });
const audio = (c: (typeof clips)[number]) => ({ itemId: c.itemId, seg: c.seg, audioUrl: c.audioUrl, durationSec: x.manifest[`${c.itemId}/${c.seg}`].durationSec, chars: c.chars, voice: c.voice });

const db = new PrismaClient();
try {
  const read = async () => {
    const live = await db.detItem.findMany({ where: { id: { in: [...wanted] } } });
    const liveAudio = await db.detItemAudio.findMany({ where: { itemId: { in: [...wanted] } } });
    const sameItem = rows.filter((r) => { const l = live.find((v) => v.id === r.id); return l && isDeepStrictEqual({ ...JSON.parse(JSON.stringify(r)), guidanceNote: r.guidanceNote ?? null }, (({ createdAt: _c, ...rest }) => JSON.parse(JSON.stringify(rest)))(l)); });
    const sameClip = clips.filter((c) => { const l = liveAudio.find((v) => v.itemId === c.itemId && v.seg === c.seg); const a = audio(c); return l && Object.entries(a).every(([k, v]) => l[k as keyof typeof l] === v); });
    return { live, liveAudio, sameItem, sameClip };
  };
  const total0 = await db.detItem.count(), clips0 = await db.detItemAudio.count();
  const b = await read();
  const differ = b.live.filter((l) => !b.sameItem.some((r) => r.id === l.id));
  const newRows = rows.filter((r) => !b.live.some((l) => l.id === r.id));
  const newClips = clips.filter((c) => !b.liveAudio.some((l) => l.itemId === c.itemId && l.seg === c.seg));
  const per: Record<string, number> = {};
  for (const r of newRows) per[r.taskType + (/-rtw-/.test(r.id) ? " (Read, Then Write)" : "")] = (per[r.taskType + (/-rtw-/.test(r.id) ? " (Read, Then Write)" : "")] ?? 0) + 1;
  console.log(`bank now: ${total0} items, ${clips0} clips. Part "${part}": create ${newRows.length} items and ${newClips.length} clips; already there ${b.sameItem.length}; different and left alone ${differ.length}${differ.length ? `: ${differ.map((d) => d.id).join(", ")}` : ""}`);
  console.log(per);
  if (!write) { console.log("DRY RUN: nothing written."); }
  else if (differ.length) { console.log("STOP: a row with one of these ids is different. Nothing written."); process.exitCode = 1; }
  else {
    await db.$transaction(async (tx) => {
      await tx.detItem.createMany({ data: newRows.map(item), skipDuplicates: true });
      await tx.detItemAudio.createMany({ data: newClips.map(audio), skipDuplicates: true });
    }, { timeout: 300_000, maxWait: 60_000 });
    const a = await read();
    const total1 = await db.detItem.count(), clips1 = await db.detItemAudio.count();
    const good = a.sameItem.length === rows.length && a.sameClip.length === clips.length && total1 === total0 + newRows.length && clips1 === clips0 + newClips.length;
    console.log(`read back: ${a.sameItem.length} of ${rows.length} items and ${a.sameClip.length} of ${clips.length} clips are exactly as built; bank ${total0} → ${total1} items, ${clips0} → ${clips1} clips. ${good ? "PASS" : "FAIL"}`);
    if (!good) process.exitCode = 1;
  }
} finally {
  await db.$disconnect();
}
