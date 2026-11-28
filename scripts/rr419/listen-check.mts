// RR-419 (DET-11) · after render_audio.py and transcribe.py: judge every clip (src/lib/rr419/listen-check.ts) and write
//   scripts/rr419/listen-check.json   { model, minRecall, passed, failed, clips: { "itemId/seg": { ok, recall } } }  (the owner's write reads it)
//   scripts/rr419/audio-manifest.json { "itemId/seg": { file, sha256, bytes, durationSec, voice, chars, textSha256 } } (what was checked)
//   npx tsx scripts/rr419/listen-check.mts
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { audioJobs, WORK } from "./jobs";
import { judgeClip, LISTEN_MIN_RECALL } from "../../src/lib/rr419/listen-check";

const ROOT = process.cwd();
const sha = (b: Buffer | string) => createHash("sha256").update(b).digest("hex");
const transcripts = JSON.parse(readFileSync(join(ROOT, "scripts", "rr419", "transcripts.json"), "utf8")) as { model: string; clips: Record<string, string> };
const rendered = JSON.parse(readFileSync(join(WORK, "rendered.json"), "utf8")) as Record<string, { durationSec: number; bytes: number }>;
const jobs = audioJobs();

const clips: Record<string, { ok: boolean; recall: number }> = {};
const manifest: Record<string, unknown> = {};
for (const j of jobs) {
  const heard = transcripts.clips[j.key];
  const r = heard === undefined ? { ok: false, recall: 0 } : judgeClip(j.lines[0].text, heard);
  clips[j.key] = r;
  const buf = readFileSync(j.file);
  manifest[j.key] = {
    file: relative(ROOT, j.file).split("\\").join("/"),
    sha256: sha(buf),
    bytes: statSync(j.file).size,
    durationSec: Math.max(1, Math.round(rendered[j.key]?.durationSec ?? 0)),
    voice: j.lines[0].voice,
    chars: j.lines[0].text.length,
    textSha256: sha(j.lines[0].text),
  };
}
const failed = Object.entries(clips).filter(([, v]) => !v.ok);
writeFileSync(join(ROOT, "scripts", "rr419", "listen-check.json"), JSON.stringify({ model: transcripts.model, minRecall: LISTEN_MIN_RECALL, passed: jobs.length - failed.length, failed: failed.length, clips }, null, 1) + "\n");
writeFileSync(join(ROOT, "scripts", "rr419", "audio-manifest.json"), JSON.stringify(manifest, null, 1) + "\n");
console.log(`listen check (${transcripts.model}, min recall ${LISTEN_MIN_RECALL}): ${jobs.length - failed.length}/${jobs.length} pass`);
for (const [k, v] of failed) console.log(`  FAIL ${k}: recall ${v.recall}`);
