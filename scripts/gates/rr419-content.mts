// RR-419 gate · checks what production will hold after the owner's write (the target built from the md5-pinned inputs), plus the audio
// that will be pointed to and the "no paid TTS" rule. Each finding names its Gap ID. No database, no network.
//   npx tsx scripts/gates/all.mts --only=rr419-content
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { defineGate } from "./_bank.mjs";

export type Finding = { gap: string; text: string };
const ROOT = process.cwd();
const sha = (b: Buffer | string) => createHash("sha256").update(b).digest("hex");

/** No paid text-to-speech anywhere in the app or the scripts (DET-11). */
export function paidTtsProblems(root = ROOT): Finding[] {
  const out: Finding[] = [];
  const walk = (dir: string) => {
    for (const f of readdirSync(dir)) {
      const p = join(dir, f);
      if (f === "node_modules" || f === "_work" || f.startsWith(".")) continue;
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(ts|tsx|mts|mjs|js|py)$/.test(f) && !/rr419-content\.mts$|sabotage-rr419\.mts$|rr419\.test\.mts$/.test(f)) {
        const s = readFileSync(p, "utf8");
        if (/api\.openai\.com\/v1\/audio\/speech|\/audio\/speech["'`]|"tts-1(-hd)?"|gpt-4o-mini-tts/.test(s)) out.push({ gap: "DET-11", text: `${p.slice(root.length + 1)} calls a paid text-to-speech API` });
      }
    }
  };
  walk(join(root, "src"));
  walk(join(root, "scripts"));
  return out;
}

/** Every clip the owner's write will point to exists, is the CHECKED file (manifest sha), says the text the target says, and passed. */
export async function audioProblems(root = ROOT): Promise<Finding[]> {
  const out: Finding[] = [];
  const { buildTarget } = await import("../../src/lib/rr419/build");
  const { readContent, readExport } = await import("../rr419/inputs");
  const t = buildTarget(readContent(), readExport());
  const mf = join(root, "scripts", "rr419", "audio-manifest.json");
  const lf = join(root, "scripts", "rr419", "listen-check.json");
  if (!existsSync(mf) || !existsSync(lf)) return [{ gap: "DET-11", text: "the audio manifest or the listen-check result is missing" }];
  const manifest = JSON.parse(readFileSync(mf, "utf8")) as Record<string, { sha256: string; textSha256: string; voice: string }>;
  const listen = JSON.parse(readFileSync(lf, "utf8")) as { clips: Record<string, { ok: boolean; recall: number }> };
  for (const a of t.audio) {
    const k = `${a.itemId}/${a.seg}`;
    const m = manifest[k];
    const file = join(root, "public", "audio", "rr419", ...a.file.split("/"));
    if (!m) { out.push({ gap: "DET-11", text: `${k}: no checked clip` }); continue; }
    if (m.textSha256 !== sha(a.text)) out.push({ gap: "DET-11", text: `${k}: the clip was rendered from a different script` });
    if (m.voice !== a.voice) out.push({ gap: "DET-11", text: `${k}: rendered in ${m.voice}, the plan says ${a.voice}` });
    if (!existsSync(file)) out.push({ gap: "DET-11", text: `${k}: file missing` });
    else if (sha(readFileSync(file)) !== m.sha256) out.push({ gap: "DET-11", text: `${k}: the file on disk is not the checked clip` });
    if (!listen.clips[k]?.ok) out.push({ gap: "DET-11", text: `${k}: failed the listen check (recall ${listen.clips[k]?.recall ?? "none"})` });
  }
  return out;
}

export async function contentProblems(): Promise<Finding[]> {
  const { rr419Problems } = await import("../../src/lib/rr419/checks");
  const { readContent, readExport, md5Problems } = await import("../rr419/inputs");
  const md5 = md5Problems().map((text) => ({ gap: "INPUT", text }));
  if (md5.length) return md5;
  const models = JSON.parse(readFileSync(join(ROOT, "src", "content", "factory", "det-model-answers.json"), "utf8"));
  return rr419Problems(readContent(), readExport(), models);
}

export default defineGate("rr419-content", async () => {
  const all = [...(await contentProblems()), ...paidTtsProblems(), ...(await audioProblems())];
  return {
    findings: all.map((f) => ({ severity: "FAIL" as const, code: f.gap, message: f.text })),
    report: [`RR-419 content, audio and paid-TTS checks over the target the owner's write applies: ${all.length} problem(s)`],
  };
});
