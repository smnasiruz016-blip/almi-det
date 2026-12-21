/**
 * RR-476 · what must be true of the new items before they may go into the bank. Pure: the gate (scripts/gates/rr476-content.mts), its
 * fault test and the insert script all ask this one function about the SAME build the insert writes.
 */
import { createHash } from "node:crypto";
import { readAndSelectPayloadSchema } from "../det/tasks/read-and-select";
import { readAndCompletePayloadSchema } from "../det/tasks/read-and-complete";
import { irV2PayloadSchema, scoreIRv2 } from "../det/tasks/interactive-reading-v2";
import { interactiveListeningPayloadSchema } from "../det/tasks/interactive-listening";
import { interactiveSpeakingPayloadSchema, isV3 } from "../det/tasks/interactive-speaking";
import { interactiveWritingPayloadSchema } from "../det/tasks/interactive-writing";
import { writingSamplePayloadSchema } from "../det/tasks/writing-sample";
import { DET_TASKS } from "../det/registry";
import { judgeClip } from "../rr419/listen-check";
import { AUDIO_ROOT, britishForms, NEAR_LIVE, READ_THEN_WRITE, RETIRED_WRITING_LABEL, tokensToText, voiceNow, VOICES_USED, type Built, type Pack } from "./build";
import type { ModelData } from "../factory/import";

export type Finding = { code: string; text: string };
export type ClipOnDisk = { sha256: string; bytes: number };
export type Manifest = Record<string, { sha256: string; textSha256: string; voice: string; durationSec: number; heard: string }>;
export type Inputs = {
  built: Built;
  pack: Pack;
  /** the model answers the app ships (src/content/rr476/models.json) */
  shipped: ModelData;
  /** words already in the live bank */
  liveWords: ReadonlySet<string>;
  /** a real English word list */
  dictionary: ReadonlySet<string>;
  manifest: Manifest;
  clip: (audioUrl: string) => ClipOnDisk | null;
};

const TENS = ["twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"], ONES = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
/** One word written two ways sounds the same: the recognizer writes digits ("91" for "ninety-one", "$2,000", "November 15"), "ebooks",
 *  "secondhand" and "alright". */
const SAME: [RegExp, string][] = [[/\be-books?\b/gi, "ebooks"], [/\bsecond-hand\b/gi, "secondhand"], [/\ball right\b/gi, "alright"], [/\bfifteenth\b/gi, "15"], [/\btwo thousand dollars\b/gi, "2000"], [/\$2,000\b/g, "2000"]];
export const digits = (s: string) => SAME.reduce((t, [a, b]) => t.replace(a, b), s).replace(new RegExp(`\\b(${TENS.join("|")})[- ](${ONES.join("|")})\\b`, "gi"), (_, t: string, o: string) => String((TENS.indexOf(t.toLowerCase()) + 2) * 10 + ONES.indexOf(o.toLowerCase()) + 1));

const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const kindOf = (id: string) => id.split("-")[1];
const RATED = new Set(["iw", "ws", "rtw", "rts", "ss", "watp", "satp"]);

export function rr476Problems(x: Inputs): Finding[] {
  const out: Finding[] = [];
  const bad = (code: string, text: string) => out.push({ code, text });
  const { rows, clips, skipped } = x.built;
  const by = (k: string) => rows.filter((r) => kindOf(r.id) === k);

  // counts per type: everything in the pack is either built or listed as left out, with a reason
  const left = (p: string) => skipped.filter((s) => s.id.startsWith(p)).length;
  const want: [string, number][] = [
    ["fib", x.pack.fill_in_the_blanks.length - left("FIB")], ["rac", x.pack.read_and_complete.length], ["ir", x.pack.interactive_reading.length],
    ["il", x.pack.interactive_listening.length], ["is", new Set(x.pack.interactive_speaking.map((t) => t.pair_id)).size], ["iw", x.pack.interactive_writing.length],
    ["ws", x.pack.writing_sample.length], ["rtw", x.pack.read_then_write.length], ["rts", x.pack.read_then_speak.length], ["ss", x.pack.speaking_sample.length],
  ];
  for (const [k, n] of want) if (by(k).length !== n || n === 0) bad("COUNT", `${k}: ${by(k).length} items built, the pack has ${n}`);
  for (const s of skipped) if (!s.why) bad("COUNT", `${s.id} was left out with no reason`);
  if (Object.keys(NEAR_LIVE).some((id) => !skipped.some((s) => s.id === id))) bad("COUNT", "an item that is almost a live item was not left out");
  const ids = new Set<string>();
  for (const r of rows) {
    if (ids.has(r.id)) bad("COUNT", `${r.id} is used twice`);
    ids.add(r.id);
    if (!/^rr476-[a-z]+-\d\d$/.test(r.id)) bad("COUNT", `${r.id}: not one of the new ids`);
    if (!r.title || !r.prompt || !r.active) bad("COUNT", `${r.id}: no title, no instruction or not active`);
  }

  // Read and Select: the key, and no "invented" word that is a real one
  const words = new Map<string, boolean>();
  const key = new Map(x.pack.read_and_select.map((w) => [w.word, w.is_real]));
  for (const r of by("rs")) {
    const p = readAndSelectPayloadSchema.safeParse(r.payload);
    if (!p.success) { bad("SHAPE", `${r.id}: the payload is not valid`); continue; }
    for (const w of p.data.words) {
      if (words.has(w.text)) bad("WORDS", `"${w.text}" is used twice`);
      words.set(w.text, w.real);
      if (key.get(w.text) !== w.real) bad("KEY", `${r.id}: "${w.text}" has the wrong key`);
      if (!w.real && x.dictionary.has(w.text.toLowerCase())) bad("WORDS", `"${w.text}" is marked invented but is a real English word`);
      if (x.liveWords.has(w.text.toLowerCase())) bad("WORDS", `"${w.text}" is already in the live bank`);
    }
  }
  if (words.size + left("RS") !== x.pack.read_and_select.length) bad("COUNT", `Read and Select: ${words.size} words built`);

  // the gap tasks: the shown text plus the key gives back the pack's text
  for (const [k, texts] of [["fib", new Map(x.pack.fill_in_the_blanks.map((f) => [`rr476-fib-${f.id.slice(-2)}`, f.sentence]))], ["rac", new Map(x.pack.read_and_complete.map((r) => [`rr476-rac-${r.id.slice(-2)}`, r.full_text]))]] as const)
    for (const r of by(k)) {
      const p = readAndCompletePayloadSchema.safeParse(r.payload);
      if (!p.success) { bad("SHAPE", `${r.id}: the payload is not valid`); continue; }
      const blanks = p.data.passage.filter((c) => c.kind === "blank");
      if (tokensToText(p.data.passage as never) !== texts.get(r.id)) bad("KEY", `${r.id}: the key does not give back the text`);
      if (!blanks.length || blanks.some((b) => b.kind === "blank" && (!b.visiblePrefix || !b.missingLetters))) bad("KEY", `${r.id}: a gap shows everything or nothing`);
      // RR-495: a British spelling of the same length is right too ("recognise")
      for (const b of blanks) if (b.kind === "blank") for (const f of britishForms(b.visiblePrefix, b.missingLetters))
        if (!(b.alsoAccept ?? []).includes(f)) bad("KEY", `${r.id} ${b.id}: "${b.visiblePrefix}${f}" is right but not accepted`);
    }

  // Interactive Reading: the official six questions, and the key earns every point
  for (const r of by("ir")) {
    const p = irV2PayloadSchema.safeParse(r.payload);
    if (!p.success) { bad("SHAPE", `${r.id}: the payload is not valid`); continue; }
    const d = p.data;
    const src = x.pack.interactive_reading.find((i) => r.id.endsWith(i.id.slice(-2)))!;
    const right = (c: { options: { id: string; text: string }[]; correctId: string }) => c.options.find((o) => o.id === c.correctId)?.text;
    if (right(d.passageQuestion) !== src.complete_the_passage.answer || right(d.idea) !== src.identify_the_idea.answer || right(d.titleQuestion) !== src.title_the_passage.answer) bad("KEY", `${r.id}: a key differs from the pack`);
    if (d.highlights.some((h) => d.fullText.slice(h.start, h.end) !== h.answer)) bad("KEY", `${r.id}: a highlight does not match the passage`);
    const run = { kind: "ir", startedAt: 1, cts: Object.fromEntries(d.blanks.map((b) => [b.id, b.correctId])), ctp: d.passageQuestion.correctId, hl: d.highlights.map((h) => ({ start: h.start, end: h.end })), idea: d.idea.correctId, title: d.titleQuestion.correctId };
    const s = scoreIRv2(r.payload, { run });
    if (s.fraction !== 1) bad("KEY", `${r.id}: the right answers earn ${s.pointsEarned} of ${s.pointsMax}`);
    // RR-495: the build reorders the options, so a "Why" line that points at an option by its place ("the first title") is wrong
    // for the learner whenever the key is elsewhere. Name the option by its words instead.
    for (const [k, v] of Object.entries(d.reasons ?? {})) {
      if (typeof v === "string" && /\b(first|second|third|fourth|last) (title|option|choice|answer|sentence)\b|\boption [a-d1-4]\b/i.test(v))
        bad("EXPLAIN", `${r.id}: the "Why" for ${k} names an option by its place, but the options are reordered`);
    }
  }

  // Interactive Listening: 3-4 sentences, 5-6 replies, the summary's points; only the speaker the learner hears has a voice
  for (const r of by("il")) {
    const p = interactiveListeningPayloadSchema.safeParse(r.payload);
    if (!p.success) { bad("SHAPE", `${r.id}: the payload is not valid`); continue; }
    const src = x.pack.interactive_listening.find((i) => r.id.endsWith(i.id.slice(-2)))!;
    const raw = r.payload as { turns: { options: string[]; correct: number; reason?: string }[]; complete: { sentences: { accept: string[] }[] }; summarize: { reference: string; keyPoints: string[] } };
    if (raw.complete.sentences.length < 3 || raw.complete.sentences.length > 4 || raw.turns.length < 5 || raw.turns.length > 6) bad("FORMAT", `${r.id}: ${raw.complete.sentences.length} sentences and ${raw.turns.length} replies (the 2026 test has 3–4 and 5–6)`);
    raw.turns.forEach((t, i) => {
      if (t.options[t.correct] !== src.listen_and_respond[i].answer) bad("KEY", `${r.id}, reply ${i + 1}: the key differs from the pack`);
      if (!t.reason) bad("EXPLAIN", `${r.id}, reply ${i + 1}: no explanation`);
    });
    if (raw.complete.sentences.some((s) => !s.accept.length)) bad("KEY", `${r.id}: a sentence accepts no answer`);
    if (!raw.summarize.reference || !raw.summarize.keyPoints.length) bad("EXPLAIN", `${r.id}: no model summary`);
  }

  // Interactive Speaking: two topics, 6-8 questions of 35 seconds, and follow-ups to choose from
  for (const r of by("is")) {
    const p = interactiveSpeakingPayloadSchema.safeParse(r.payload);
    if (!p.success || !isV3(p.data)) { bad("SHAPE", `${r.id}: the payload is not valid`); continue; }
    const turns = p.data.topics.reduce((n, t) => n + t.turns, 0);
    if (p.data.topics.length !== 2 || turns < 6 || turns > 8 || p.data.maxSeconds !== 35) bad("FORMAT", `${r.id}: ${p.data.topics.length} topics, ${turns} questions of ${p.data.maxSeconds} s`);
    if (p.data.topics.some((t) => t.pool.length <= t.turns - 1)) bad("FORMAT", `${r.id}: the follow-up pool leaves no choice`);
  }

  // writing and speaking with a rating: valid, a rater's reference, and models at three levels in what the app ships
  for (const r of rows.filter((q) => RATED.has(kindOf(q.id)))) {
    const schema = r.taskType === "INTERACTIVE_WRITING" ? interactiveWritingPayloadSchema : r.taskType === "WRITING_SAMPLE" ? writingSamplePayloadSchema : null;
    if (schema && !schema.safeParse(r.payload).success) bad("SHAPE", `${r.id}: the payload is not valid`);
    const m = x.shipped.items.find((i) => i.liveItemId === r.id);
    if (!m || m.status !== "ready" || m.answers.length !== 3 || m.answers.some((a) => !a.text.trim())) bad("MODEL", `${r.id}: the app has no three model answers for it`);
    else if (m.title !== r.title || m.taskType !== r.taskType) bad("MODEL", `${r.id}: the model answers belong to another item`);
  }

  // a retired format is never presented as a current task
  for (const r of rows) {
    const v = (r.payload as { variant?: string }).variant;
    if (kindOf(r.id) === "rtw" ? v !== READ_THEN_WRITE || !r.guidanceNote?.includes(RETIRED_WRITING_LABEL) : v) bad("RETIRED", `${r.id}: the retired-format mark is missing or wrong`);
    if (DET_TASKS[r.taskType as keyof typeof DET_TASKS]?.extraPractice) bad("RETIRED", `${r.id}: ${r.taskType} is not in the 2026 test`);
    if (kindOf(r.id) !== "rtw" && /read,? then write|read aloud|listen,? then speak/i.test(`${r.title} ${r.prompt}`)) bad("RETIRED", `${r.id}: names a retired task as a current one`);
  }

  // every line the learner hears has its clip: the right voice, the right words, the checked file, heard back by a recognizer
  for (const c of clips) {
    const k = `${c.itemId}/${c.seg}`;
    const m = x.manifest[k];
    if (!VOICES_USED.has(c.voice) && voiceNow(c.voice) !== c.voice) bad("AUDIO", `${k}: ${c.voice} is not a voice that exists`);
    if (!c.audioUrl.startsWith(`${AUDIO_ROOT}/`)) bad("AUDIO", `${k}: the clip is outside ${AUDIO_ROOT}`);
    if (!m) { bad("AUDIO", `${k}: no clip was made`); continue; }
    if (m.textSha256 !== sha(c.text) || m.voice !== c.voice) bad("AUDIO", `${k}: the clip was made from another text or voice`);
    const f = x.clip(c.audioUrl);
    if (!f) bad("AUDIO", `${k}: the file is missing`);
    else if (f.sha256 !== m.sha256 || f.bytes < 1000) bad("AUDIO", `${k}: the file is not the checked clip`);
    if (m.durationSec < 1) bad("AUDIO", `${k}: the clip has no length`);
    const j = judgeClip(digits(c.text), digits(m.heard));
    if (!j.ok) bad("AUDIO", `${k}: the recognizer heard ${Math.round(j.recall * 100)}% of the words`);
  }
  return out;
}
