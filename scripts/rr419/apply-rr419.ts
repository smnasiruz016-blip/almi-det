// RR-419 · the OWNER's write — run by the owner only, through C:\Projects\_handoffs\RR419_owner_block.ps1. Never by the build.
//   npx tsx scripts/rr419/apply-rr419.ts                                     dry run: writes nothing, prints the whole plan
//   $env:RR419_CONFIRM='YES'; npx tsx scripts/rr419/apply-rr419.ts --apply   the write: ONE transaction (300 s), then the readback
// It reaches the database only through prisma443() (Neon, port 443, IPv4 only inside this process: DET-13). It stops before anything if
// an input's md5 differs or the audio has no listen-check result. No table changes (no migration). Nothing is deleted: a retired item is
// made inactive and keeps its attempts. A row that differs from the 27 Nov export is BLOCKED, listed, and left as it is.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Prisma, type PrismaClient } from "@prisma/client";
import { buildTarget } from "../../src/lib/rr419/build";
import { decide, tally, type Decision, type LiveAudio, type LiveItem } from "../../src/lib/rr419/plan";
import { modelAnswersFor } from "../../src/lib/factory/model-answers";
import { md5Problems, readContent, readExport } from "./inputs";
import { prisma443, confirmed, TX_LIMITS } from "./db-443";

export const LISTEN_CHECK_FILE = join(process.cwd(), "scripts", "rr419", "listen-check.json");
export const MANIFEST_FILE = join(process.cwd(), "scripts", "rr419", "audio-manifest.json");
const sha = (b: Buffer | string) => createHash("sha256").update(b).digest("hex");
type Db = Pick<PrismaClient, "detItem" | "detItemAudio">;
const ITEM_SELECT = { id: true, taskType: true, title: true, prompt: true, payload: true, difficulty: true, guidanceNote: true, timeLimitSeconds: true, topicTag: true, active: true } as const;

export function listenFailures(file = LISTEN_CHECK_FILE): Set<string> {
  if (!existsSync(file)) throw new Error("STOP: no listen-check result (scripts/rr419/listen-check.json). The audio has not been checked.");
  const j = JSON.parse(readFileSync(file, "utf8")) as { clips: Record<string, { ok: boolean }> };
  return new Set(Object.entries(j.clips).filter(([, v]) => !v.ok).map(([k]) => k));
}

export async function plan(db: Db) {
  const bad = md5Problems();
  if (bad.length) throw new Error(`STOP: an input differs from its pinned md5 (nothing was read from it):\n  ${bad.join("\n  ")}`);
  const target = buildTarget(readContent(), readExport());
  const ids = [...new Set([...target.updates.map((u) => u.id), ...target.creates.map((c) => c.row.id)])];
  const live = (await db.detItem.findMany({ where: { id: { in: ids } }, select: ITEM_SELECT })) as unknown as LiveItem[];
  const all = (await db.detItem.findMany({ select: { id: true, taskType: true, title: true, active: true } })) as { id: string; taskType: string; title: string; active: boolean }[];
  const audioIds = [...new Set(target.audio.map((a) => a.itemId))];
  const liveAudio = (await db.detItemAudio.findMany({ where: { itemId: { in: audioIds } }, select: { itemId: true, seg: true, audioUrl: true, voice: true, durationSec: true, chars: true } })) as LiveAudio[];
  // every clip must be the one that was CHECKED: same text, same bytes on disk; its duration comes from the checked file
  const failed = listenFailures();
  const manifest = existsSync(MANIFEST_FILE) ? (JSON.parse(readFileSync(MANIFEST_FILE, "utf8")) as Record<string, { file: string; sha256: string; durationSec: number; textSha256: string }>) : {};
  for (const a of target.audio) {
    const k = `${a.itemId}/${a.seg}`;
    const m = manifest[k];
    const file = join(process.cwd(), "public", "audio", "rr419", ...a.file.split("/"));
    const ok = m && m.textSha256 === sha(a.text) && existsSync(file) && sha(readFileSync(file)) === m.sha256;
    if (!ok) failed.add(k);
    else a.durationSec = m.durationSec;
  }
  const d = decide(target, live, liveAudio, failed);
  // whole-bank active counts: rows outside the plan stay as they are
  const outside = all.filter((r) => !ids.includes(r.id));
  const add = (o: Record<string, number>, rows: { taskType: string; active: boolean }[]) => {
    const x = { ...o };
    for (const r of rows) if (r.active) x[r.taskType] = (x[r.taskType] ?? 0) + 1;
    return x;
  };
  const before = add(d.activeBefore, outside);
  const after = add(d.activeAfter, outside);
  // DET-01: model answers ship in the app (src/content/factory/det-model-answers.json) and match by item id: 0 database writes
  const ws = all.filter((r) => r.active && ["WRITE_ABOUT_THE_PHOTO", "INTERACTIVE_WRITING", "WRITING_SAMPLE", "SPEAK_ABOUT_THE_PHOTO", "READ_THEN_SPEAK", "SPEAKING_SAMPLE"].includes(r.taskType));
  const withModels = ws.filter((r) => modelAnswersFor(r.taskType, r.title, r.id));
  return { target, d, before, after, ws, withModels };
}

const LABEL: Record<string, string> = {
  "DET-02": "Read and Select (skeptical)",
  "DET-03": "Fill in the Blanks",
  "DET-04": "Read and Complete",
  "DET-05": "Listen and Type (new sentences)",
  "DET-06": "Interactive Listening",
  "DET-07": "Interactive Speaking",
  "DET-08": "Read, Then Speak bullet points",
  "DET-09": "Interactive Reading",
  "DET-11": "Audio clips (free Edge voices)",
  "DET-12": "Extra practice labels",
  "DET-16": "Instruction text",
};

export function report(r: Awaited<ReturnType<typeof plan>>) {
  const t = tally(r.d);
  console.log("RR-419 plan (a dry run writes nothing)");
  console.log("migration: none (RR-419 changes no table)");
  console.log(`DET-01 model answers: ${r.withModels.length} of ${r.ws.length} live Writing/Speaking items have them; database writes: 0 (they ship in the app and match by item id)`);
  for (const g of Object.keys(LABEL)) {
    const x = t[g] ?? { apply: 0, already: 0, blocked: 0 };
    console.log(`${g} ${LABEL[g]}: ${x.apply} apply, ${x.already} already, ${x.blocked} blocked`);
  }
  for (const i of r.d.items.filter((i) => i.status === "blocked")) console.log(`  BLOCKED ${i.gap} ${i.id} "${i.title}": ${i.reason}`);
  for (const a of r.d.audio.filter((a) => a.status === "blocked")) console.log(`  BLOCKED DET-11 clip ${a.a.itemId}/${a.a.seg}: ${a.reason}`);
  const n = (k: "apply" | "already" | "blocked") => r.d.items.filter((i) => i.status === k).length;
  console.log(`rows: ${n("apply")} to write (${r.d.items.filter((i) => i.status === "apply" && i.kind === "create").length} new), ${n("already")} already done, ${n("blocked")} blocked · clips: ${r.d.audio.filter((a) => a.status === "apply").length} to point, ${r.d.audio.filter((a) => a.status === "already").length} already, ${r.d.audio.filter((a) => a.status === "blocked").length} blocked`);
  console.log("active items per task type, before → after:");
  for (const k of [...new Set([...Object.keys(r.before), ...Object.keys(r.after)])].sort()) console.log(`  ${k}: ${r.before[k] ?? 0} → ${r.after[k] ?? 0}`);
  const tot = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);
  console.log(`  total active: ${tot(r.before)} → ${tot(r.after)}`);
}

/**
 * RR-419 fix 1 · the write in FEW round trips. The first version sent one statement per row and per clip (652 round trips), which
 * ran past the 300 s transaction limit on the owner's slow line (and was rolled back). Now each kind of change goes in batches of
 * WRITE_BATCH rows per statement: 232 updates → 10 statements, 78 new rows → 4, 342 clip pointers → 15. Still ONE transaction.
 * Values are always bound parameters (Prisma.sql), never pasted into the SQL text.
 */
export const WRITE_BATCH = 25;
const chunks = <T,>(xs: T[], n = WRITE_BATCH) => Array.from({ length: Math.ceil(xs.length / n) }, (_, i) => xs.slice(i * n, i * n + n));

export async function write(tx: Pick<PrismaClient, "$executeRaw">, d: Decision, progress: (line: string) => void = console.log) {
  const updates = d.items.filter((i) => i.status === "apply" && i.kind === "update");
  const creates = d.items.filter((i) => i.status === "apply" && i.kind === "create");
  const clips = d.audio.filter((x) => x.status === "apply");
  const total = updates.length + creates.length + clips.length;
  let done = 0;
  const tick = (n: number, what: string) => { done += n; progress(`  written ${done} of ${total} (${what})`); };

  for (const part of chunks(updates)) {
    const values = Prisma.join(part.map((i) => Prisma.sql`(${i.id}::text, ${i.to.title}::text, ${i.to.prompt}::text, ${JSON.stringify(i.to.payload)}::jsonb, ${i.to.guidanceNote}::text, ${i.to.timeLimitSeconds}::int, ${i.to.active}::boolean)`));
    const n = await tx.$executeRaw`UPDATE "DetItem" AS d SET "title" = v.title, "prompt" = v.prompt, "payload" = v.payload, "guidanceNote" = v.guidance, "timeLimitSeconds" = v.tl, "active" = v.active FROM (VALUES ${values}) AS v(id, title, prompt, payload, guidance, tl, active) WHERE d."id" = v.id`;
    if (n !== part.length) throw new Error(`an update batch changed ${n} rows, expected ${part.length}: rolled back`);
    tick(n, "rows changed in place");
  }
  for (const part of chunks(creates)) {
    const values = Prisma.join(part.map((i) => {
      const r = i.row!;
      return Prisma.sql`(${r.id}::text, ${r.taskType}::text::"DetTaskType", ${r.title}::text, ${r.prompt}::text, ${JSON.stringify(r.payload)}::jsonb, ${r.difficulty}::text::"DetDifficulty", ${r.guidanceNote}::text, ${r.timeLimitSeconds}::int, ${r.topicTag}::text, ${i.to.active}::boolean)`;
    }));
    const n = await tx.$executeRaw`INSERT INTO "DetItem" ("id", "taskType", "title", "prompt", "payload", "difficulty", "guidanceNote", "timeLimitSeconds", "topicTag", "active") VALUES ${values}`;
    if (n !== part.length) throw new Error(`a create batch added ${n} rows, expected ${part.length}: rolled back`);
    tick(n, "new rows");
  }
  for (const part of chunks(clips)) {
    // a new DetItemAudio row needs an id (Prisma makes cuids client-side); ours is stable: rr419a-<itemId>-<seg>
    const values = Prisma.join(part.map(({ a }) => Prisma.sql`(${`rr419a-${a.itemId}-${a.seg}`}::text, ${a.itemId}::text, ${a.seg}::int, ${a.audioUrl}::text, ${a.durationSec ?? 0}::int, ${a.chars}::int, ${a.voice}::text)`));
    const n = await tx.$executeRaw`INSERT INTO "DetItemAudio" ("id", "itemId", "seg", "audioUrl", "durationSec", "chars", "voice", "createdAt", "updatedAt") SELECT v.id, v.item, v.seg, v.url, v.dur, v.chars, v.voice, now(), now() FROM (VALUES ${values}) AS v(id, item, seg, url, dur, chars, voice) ON CONFLICT ("itemId", "seg") DO UPDATE SET "audioUrl" = EXCLUDED."audioUrl", "durationSec" = EXCLUDED."durationSec", "chars" = EXCLUDED."chars", "voice" = EXCLUDED."voice", "updatedAt" = now()`;
    if (n !== part.length) throw new Error(`a clip batch set ${n} rows, expected ${part.length}: rolled back`);
    tick(n, "clips pointed");
  }
  return { total, statements: chunks(updates).length + chunks(creates).length + chunks(clips).length };
}

export async function run(db: PrismaClient, opts: { apply: boolean; yes: boolean; expectUntouched?: boolean; txTimeoutMs?: number }): Promise<number> {
  const r = await plan(db);
  report(r);
  if (opts.expectUntouched) {
    // RR-419 fix 1: the timed-out write must have rolled back. Production must still be exactly the 27 Nov export.
    const already = r.d.items.filter((i) => i.status === "already").length + r.d.audio.filter((a) => a.status === "already").length;
    const blocked = r.d.items.filter((i) => i.status === "blocked").length + r.d.audio.filter((a) => a.status === "blocked").length;
    if (already || blocked) {
      console.log(`STOP: production is NOT as exported: ${already} already written, ${blocked} blocked. Nothing written now; send this output to CC.`);
      return 2;
    }
    console.log("UNTOUCHED: production is exactly as exported (0 already, 0 blocked): the earlier timed-out write was rolled back.");
  }
  if (!opts.apply) {
    console.log("DRY RUN: nothing written.");
    return 0;
  }
  if (!opts.yes) {
    console.log("NOT WRITTEN: the write needs RR419_CONFIRM=YES (capital letters).");
    return 1;
  }
  const started = Date.now();
  const limits = { ...TX_LIMITS, ...(opts.txTimeoutMs ? { timeout: opts.txTimeoutMs } : {}) };
  console.log(`writing in ONE transaction (limit ${Math.round(limits.timeout / 60000)} min); progress:`);
  await db.$transaction(async (tx) => {
    const again = await plan(tx as unknown as Db); // the plan is made again INSIDE the transaction
    console.log(`  plan re-made inside the transaction (${Math.round((Date.now() - started) / 1000)} s)`);
    const w = await write(tx as unknown as PrismaClient, again.d, (line) => console.log(`${line} · ${Math.round((Date.now() - started) / 1000)} s`));
    console.log(`  ${w.total} changes in ${w.statements} statements; committing…`);
  }, limits);
  console.log(`committed after ${Math.round((Date.now() - started) / 1000)} s`);
  const back = await plan(db);
  const left = back.d.items.filter((i) => i.status === "apply").length + back.d.audio.filter((a) => a.status === "apply").length;
  const blocked = back.d.items.filter((i) => i.status === "blocked").length + back.d.audio.filter((a) => a.status === "blocked").length;
  const tot = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);
  console.log(`WROTE in one transaction. Readback: rows in place ${back.d.items.filter((i) => i.status === "already").length} of ${back.d.items.length}, clips in place ${back.d.audio.filter((a) => a.status === "already").length} of ${back.d.audio.length}, model answers ${back.withModels.length} of ${back.ws.length}, total active ${tot(back.before)}; blocked ${blocked}, left to do ${left}.`);
  return left === 0 ? 0 : 1;
}

if (process.argv[1] && /apply-rr419\.ts$/.test(process.argv[1])) {
  const apply = process.argv.includes("--apply");
  const db = prisma443();
  run(db, { apply, yes: confirmed(), expectUntouched: process.argv.includes("--expect-untouched") })
    .then((code) => { process.exitCode = code; })
    .catch((e) => { console.error(`STOPPED: ${String((e as Error)?.message ?? e).replace(/postgres(ql)?:\/\/\S+/g, "[url hidden]").slice(0, 800)}`); process.exitCode = 1; })
    .finally(() => db.$disconnect());
}
