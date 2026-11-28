// RR-419 · the OWNER's write — run by the owner only, through C:\Projects\_handoffs\RR419_owner_block.ps1. Never by the build.
//   npx tsx scripts/rr419/apply-rr419.ts                                     dry run: writes nothing, prints the whole plan
//   $env:RR419_CONFIRM='YES'; npx tsx scripts/rr419/apply-rr419.ts --apply   the write: ONE transaction (300 s), then the readback
// It reaches the database only through prisma443() (Neon, port 443, IPv4 only inside this process: DET-13). It stops before anything if
// an input's md5 differs or the audio has no listen-check result. No table changes (no migration). Nothing is deleted: a retired item is
// made inactive and keeps its attempts. A row that differs from the 27 Nov export is BLOCKED, listed, and left as it is.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Prisma, PrismaClient } from "@prisma/client";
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

async function write(tx: Db, d: Decision) {
  for (const i of d.items) {
    if (i.status !== "apply") continue;
    if (i.kind === "update") {
      await tx.detItem.update({ where: { id: i.id }, data: { title: i.to.title, prompt: i.to.prompt, payload: i.to.payload as Prisma.InputJsonValue, guidanceNote: i.to.guidanceNote, timeLimitSeconds: i.to.timeLimitSeconds, active: i.to.active } });
    } else {
      const r = i.row!;
      await tx.detItem.create({ data: { id: r.id, taskType: r.taskType as never, title: r.title, prompt: r.prompt, payload: r.payload as Prisma.InputJsonValue, difficulty: r.difficulty, guidanceNote: r.guidanceNote, timeLimitSeconds: r.timeLimitSeconds, topicTag: r.topicTag, active: i.to.active } });
    }
  }
  for (const x of d.audio) {
    if (x.status !== "apply") continue;
    const a = x.a;
    const data = { audioUrl: a.audioUrl, voice: a.voice, chars: a.chars, durationSec: a.durationSec ?? 0 };
    await tx.detItemAudio.upsert({ where: { itemId_seg: { itemId: a.itemId, seg: a.seg } }, update: data, create: { itemId: a.itemId, seg: a.seg, ...data } });
  }
}

export async function run(db: PrismaClient, opts: { apply: boolean; yes: boolean }): Promise<number> {
  const r = await plan(db);
  report(r);
  if (!opts.apply) {
    console.log("DRY RUN: nothing written.");
    return 0;
  }
  if (!opts.yes) {
    console.log("NOT WRITTEN: the write needs RR419_CONFIRM=YES (capital letters).");
    return 1;
  }
  await db.$transaction(async (tx) => {
    const again = await plan(tx as unknown as Db); // the plan is made again INSIDE the transaction
    await write(tx as unknown as Db, again.d);
  }, TX_LIMITS);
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
  run(db, { apply, yes: confirmed() })
    .then((code) => { process.exitCode = code; })
    .catch((e) => { console.error(`STOPPED: ${String((e as Error)?.message ?? e).replace(/postgres(ql)?:\/\/\S+/g, "[url hidden]").slice(0, 800)}`); process.exitCode = 1; })
    .finally(() => db.$disconnect());
}
