// RR-419 (DET-11) · the audio work list, from the SAME target the owner's write applies: one job per clip, its exact text, its voice,
// and its file under public/audio/rr419/. Writes scripts/rr419/_work/jobs.json for render_audio.py and transcribe.py.
//   npx tsx scripts/rr419/jobs.ts
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildTarget } from "../../src/lib/rr419/build";
import { readContent, readExport } from "./inputs";

export const PUBLIC_AUDIO = join(process.cwd(), "public", "audio", "rr419");
export const WORK = join(process.cwd(), "scripts", "rr419", "_work");

export function audioJobs() {
  const t = buildTarget(readContent(), readExport());
  return t.audio.map((a) => ({ key: `${a.itemId}/${a.seg}`, file: join(PUBLIC_AUDIO, ...a.file.split("/")), lines: [{ text: a.text, voice: a.voice, pitch: null }] }));
}

if (process.argv[1]?.endsWith("jobs.ts")) {
  const jobs = audioJobs();
  mkdirSync(WORK, { recursive: true });
  writeFileSync(join(WORK, "jobs.json"), JSON.stringify(jobs, null, 1));
  console.log(`${jobs.length} jobs → scripts/rr419/_work/jobs.json`);
}
