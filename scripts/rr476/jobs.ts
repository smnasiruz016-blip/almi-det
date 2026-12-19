// RR-476 · build the new items once and write what the other tools read:
//   npx tsx scripts/rr476/jobs.ts            prints the counts, what was left out, and any shape problem
//   npx tsx scripts/rr476/jobs.ts --write    also writes the model answers the app ships and the audio work list
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { build, type Built, type Pack } from "../../src/lib/rr476/build";

const ROOT = process.cwd();
export const PACK_MD5 = "b2044014fd4c4cafaf8884667d55e841";
export const PUBLIC_AUDIO = join(ROOT, "public", "audio", "rr476");
export const WORK = join(ROOT, "scripts", "rr476", "_work");
export const MODELS_FILE = join(ROOT, "src", "content", "rr476", "models.json");

export function readPack(): Pack {
  const buf = readFileSync(join(ROOT, "src", "content", "rr476", "pack.json"));
  const md5 = createHash("md5").update(buf).digest("hex");
  if (md5 !== PACK_MD5) throw new Error(`the content pack changed (md5 ${md5}): a changed pack is reviewed, not built`);
  return JSON.parse(buf.toString("utf8")) as Pack;
}
/** The words already in the live bank on 19 Dec 2026, from the read-only export. */
export const liveWords = () => new Set(JSON.parse(readFileSync(join(ROOT, "src", "content", "rr476", "live-words.json"), "utf8")) as string[]);
export const built = (): Built => build(readPack(), liveWords());

if (process.argv[1]?.endsWith("jobs.ts")) {
  const b = built();
  const n: Record<string, number> = {};
  for (const r of b.rows) n[r.id.split("-")[1]] = (n[r.id.split("-")[1]] ?? 0) + 1;
  console.log("rows", b.rows.length, n, "clips", b.clips.length, "models", b.models.items.length);
  console.log("left out:", b.skipped.map((s) => `${s.id} ${s.text}`).join("; "));
  if (process.argv.includes("--write")) {
    mkdirSync(WORK, { recursive: true });
    writeFileSync(MODELS_FILE, JSON.stringify(b.models, null, 1) + "\n");
    writeFileSync(join(WORK, "jobs.json"), JSON.stringify(b.clips.map((c) => ({ key: `${c.itemId}/${c.seg}`, file: join(PUBLIC_AUDIO, ...c.file.split("/")), lines: [{ text: c.text, voice: c.voice, pitch: null }] })), null, 1));
    console.log("wrote models.json and _work/jobs.json");
  }
}
