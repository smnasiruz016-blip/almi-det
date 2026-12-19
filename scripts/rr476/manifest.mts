// RR-476 · after render_audio.py and the recognizer (scripts/rr419/transcribe.py --out scripts/rr476/_work/transcripts.json): write what was
// checked, src/content/rr476/audio-manifest.json. The gate judges it; this only records it.
//   npx tsx scripts/rr476/manifest.mts
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { judgeClip } from "../../src/lib/rr419/listen-check";
import { built, PUBLIC_AUDIO, WORK } from "./jobs";
import { MANIFEST_FILE } from "./inputs";
import { digits, type Manifest } from "../../src/lib/rr476/checks";

const sha = (b: Buffer | string) => createHash("sha256").update(b).digest("hex");
const heard = (JSON.parse(readFileSync(join(WORK, "transcripts.json"), "utf8")) as { clips: Record<string, string> }).clips;
const rendered = JSON.parse(readFileSync(join(WORK, "rendered.json"), "utf8")) as Record<string, { durationSec: number }>;
const m: Manifest = {};
let waiting = 0;
const low: string[] = [];
for (const c of built().clips) {
  const k = `${c.itemId}/${c.seg}`;
  if (heard[k] === undefined) { waiting++; continue; }
  m[k] = { sha256: sha(readFileSync(join(PUBLIC_AUDIO, ...c.file.split("/")))), textSha256: sha(c.text), voice: c.voice, durationSec: Math.max(1, Math.round(rendered[k]?.durationSec ?? 0)), heard: heard[k] };
  const j = judgeClip(digits(c.text), digits(heard[k]));
  if (!j.ok) low.push(`${k}: ${j.recall}\n     said:  ${c.text}\n     heard: ${heard[k]}`);
}
writeFileSync(MANIFEST_FILE, JSON.stringify(m, null, 0).replace(/},"/g, '},\n"') + "\n");
console.log(`${Object.keys(m).length} clips recorded, ${waiting} not listened to yet, ${low.length} to look at`);
for (const l of low) console.log("  " + l);
