// RR-419 · SABOTAGE: each check must turn RED on a planted fault and GREEN again after the restore (the command's §4 list).
// Content faults are planted in an IN-MEMORY copy of the inputs (the pinned files are never touched); the md5 fault is planted in a
// TEMPORARY copy of the inputs folder; the clip fault renders ONE clip from a different script into a temp folder and puts it through the
// same ears (faster-whisper) and the same judge; the two public-page faults use scripts/rr419/sabotage-public.mts, which restores the
// page byte for byte. Every child process is hidden and never detached.
//   npx tsx scripts/rr419/sabotage-rr419.mts
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { rr419Problems } from "../../src/lib/rr419/checks";
import { judgeClip } from "../../src/lib/rr419/listen-check";
import { readContent, readExport, md5Problems, INPUT_DIR } from "./inputs";
import { audioJobs } from "./jobs";

const models = JSON.parse(readFileSync(join(process.cwd(), "src", "content", "factory", "det-model-answers.json"), "utf8"));
const ex = readExport();
const clone = <T,>(x: T): T => structuredClone(x);
let ok = 0, bad = 0;
function expect(name: string, red: boolean, green: boolean, detail = "") {
  const pass = red && green;
  pass ? ok++ : bad++;
  console.log(`  ${pass ? "PASS" : "FAIL"}  ${name}: planted → ${red ? "RED" : "still GREEN (blind!)"}; restored → ${green ? "GREEN" : "still RED"}${detail ? ` · ${detail}` : ""}`);
}
const problems = (c = readContent(), m = models) => rr419Problems(c, ex, m);
const base = problems();
const has = (ps: { gap: string; text: string }[], re: RegExp) => ps.some((p) => re.test(`${p.gap} ${p.text}`));
console.log(`baseline: ${base.length} problem(s)${base.length ? ` (${base.slice(0, 3).map((p) => p.text).join(" | ")})` : ""}`);

// 1 · a Read and Complete gap in the FIRST sentence
{
  const c = clone(readContent());
  const r = c.readAndComplete.find((x) => x.mode === "new")!;
  const p = r.payload as { passage: { kind: string; text?: string }[] };
  const first = p.passage[0] as { kind: string; text: string };
  const w = first.text.split(" ")[1];
  p.passage.splice(0, 1, { kind: "text", text: first.text.split(" ")[0] }, { kind: "blank", id: "bx", visiblePrefix: w.slice(0, Math.ceil(w.length / 2)), missingLetters: w.slice(Math.ceil(w.length / 2)).replace(/[^A-Za-z]/g, "") || "s" } as never, { kind: "text", text: first.text.split(" ").slice(2).join(" ") || "x." });
  expect("RAC gap in the first sentence", has(problems(c), /DET-04 .*first sentence has a gap/), !has(problems(), /first sentence has a gap/));
}
// 2 · a Fill in the Blanks blank that is NOT the second half
{
  const c = clone(readContent());
  const f = c.fillInTheBlanks[0].payload as { passage: { kind: string; visiblePrefix?: string; missingLetters?: string }[] };
  const b = f.passage.find((t) => t.kind === "blank")!;
  const word = b.visiblePrefix! + b.missingLetters!;
  b.visiblePrefix = word.slice(0, word.length - 1);
  b.missingLetters = word.slice(-1);
  expect("FIB blank that is not the second half", has(problems(c), /DET-03 .*not missing its second half/), !has(problems(), /second half/));
}
// 3 · an Interactive Reading passage with 2 blanks
{
  const c = clone(readContent());
  const n = c.interactiveReading.new[0];
  n.completeTheSentences.blanks = n.completeTheSentences.blanks.slice(0, 2);
  n.completeTheSentences.text = n.completeTheSentences.text.replace(/\{[3-9]\}|\{10\}/g, "x");
  n.fullText = n.fullText; // unchanged
  expect("IR passage with 2 blanks", has(problems(c), /DET-09 .*(2 blanks|not the six-question shape|blanks)/), !has(problems(), /DET-09/));
}
// 4 · an Interactive Reading highlight answer that is not in the text
{
  const c = clone(readContent());
  c.interactiveReading.new[1].highlight[0].answer = "a sentence that is nowhere in this passage";
  expect("IR highlight answer not in the text", has(problems(c), /DET-09 .*(appears 0 times|official shape \(highlights)/), !has(problems(), /appears 0 times/));
}
// 5 · a Listen and Complete item with 2 sentences
{
  const c = clone(readContent());
  const k = Object.keys(c.interactiveListening.liveListenAndComplete)[0];
  c.interactiveListening.liveListenAndComplete[k] = c.interactiveListening.liveListenAndComplete[k].slice(0, 2);
  expect("Listen and Complete with 2 sentences", has(problems(c), /DET-06 .*(2 sentences|does not parse|official shape)/), !has(problems(), /DET-06/));
}
// 6 · an Interactive Speaking set with 1 topic
{
  const c = clone(readContent());
  c.interactiveSpeaking.sets[0].topics = c.interactiveSpeaking.sets[0].topics.slice(0, 1);
  expect("Interactive Speaking set with 1 topic", has(problems(c), /DET-07 .*not a two-topic set/), !has(problems(), /DET-07/));
}
// 7 · an input whose md5 changed (temporary copy of the inputs folder)
{
  const tmp = mkdtempSync(join(tmpdir(), "rr419md5-"));
  cpSync(INPUT_DIR, tmp, { recursive: true });
  const f = join(tmp, "DET_RR419_content.json");
  const orig = readFileSync(f);
  writeFileSync(f, Buffer.concat([orig, Buffer.from(" ")]));
  const red = md5Problems(tmp).some((p) => p.startsWith("DET_RR419_content.json"));
  writeFileSync(f, orig);
  const green = md5Problems(tmp).length === 0;
  rmSync(tmp, { recursive: true, force: true });
  expect("an input md5 changed", red, green);
}
// 8 · a clip rendered from a DIFFERENT script (rendered and heard for real, offline)
{
  const jobs = audioJobs();
  const j = jobs.find((x) => x.key.startsWith("rr419-lat-"))!;
  const other = jobs.find((x) => x.key.startsWith("rr419-lat-") && x.key !== j.key)!;
  const tmp = mkdtempSync(join(tmpdir(), "rr419clip-"));
  const job = [{ key: "sabotage", file: join(tmp, "sabotage.mp3"), lines: [{ text: other.lines[0].text, voice: j.lines[0].voice, pitch: null }] }];
  writeFileSync(join(tmp, "jobs.json"), JSON.stringify(job));
  const NO = { windowsHide: true, encoding: "utf8" as const };
  const r1 = spawnSync("python", ["-I", join("scripts", "rr419", "render_audio.py"), join(tmp, "jobs.json")], NO);
  const r2 = spawnSync("python", ["-I", join("scripts", "rr419", "transcribe.py"), join(tmp, "jobs.json"), "--out", join(tmp, "t.json")], NO);
  if (r1.status !== 0 || r2.status !== 0) { bad++; console.log(`  FAIL  clip from a different script: could not render/hear it (${(r1.stderr || r2.stderr).slice(0, 200)})`); }
  else {
    const heard = (JSON.parse(readFileSync(join(tmp, "t.json"), "utf8")) as { clips: Record<string, string> }).clips.sabotage;
    const real = (JSON.parse(readFileSync(join("scripts", "rr419", "transcripts.json"), "utf8")) as { clips: Record<string, string> }).clips[j.key];
    const planted = judgeClip(j.lines[0].text, heard);
    const restored = judgeClip(j.lines[0].text, real);
    expect("a clip rendered from a different script", !planted.ok, restored.ok, `recall ${planted.recall} vs ${restored.recall}`);
  }
  rmSync(tmp, { recursive: true, force: true });
}
// 11 · a model answer detached from its live item
{
  const m = clone(models);
  const it = m.items.find((i: { liveItemId?: string }) => i.liveItemId);
  delete it.liveItemId;
  expect("a model answer detached from its live item", has(problems(readContent(), m), /DET-01 .*no model answers attached/), !has(problems(), /DET-01/));
}
// 9, 10 (+ review stars) · "Literacy" and "unscored" put back on a public page: the public-honesty gate (restores byte for byte)
{
  const r = spawnSync(process.execPath, [join("node_modules", "tsx", "dist", "cli.mjs"), join("scripts", "rr419", "sabotage-public.mts")], { windowsHide: true, encoding: "utf8" });
  const out = `${r.stdout}${r.stderr}`;
  const lines = out.split("\n").filter((l) => /PASS|FAIL|RED|GREEN/.test(l));
  for (const l of lines) console.log(`    ${l.trim()}`);
  expect('"Literacy" / "unscored" / review stars on a public page (sabotage-public.mts)', r.status === 0 && /Literacy/i.test(out) && /unscored/i.test(out), r.status === 0);
}

console.log(`\n${ok} passed, ${bad} failed`);
process.exitCode = bad ? 1 : 0;
