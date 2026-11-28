/**
 * RR-419 · the content gate. It reads the SOURCE PRODUCTION WILL HOLD after the owner's write: the target built from the pinned inputs
 * (build.ts), not the seed files. Each finding names its Gap ID. Pure: the gate script, the tests and the sabotage runs call it with real
 * or deliberately broken inputs.
 */
import { buildTarget, type Export, type Row } from "./build";
import { irV2PayloadSchema, filledFirstHalf, missingSentence } from "../det/tasks/interactive-reading-v2";
import { interactiveListeningPayloadSchema, isCompleteV2 } from "../det/tasks/interactive-listening";
import { interactiveSpeakingV2Schema } from "../det/tasks/interactive-speaking";
import { readAndCompletePayloadSchema } from "../det/tasks/read-and-complete";
import { isFemale } from "./voices";
import type { ModelData } from "../factory/import";

type Content = Parameters<typeof buildTarget>[0];
type Token = { kind: "text"; text: string } | { kind: "blank"; id: string; visiblePrefix: string; missingLetters: string; suffix?: string };

/** "second half missing": the first ⌈n/2⌉ letters show (the pack's split). */
export const secondHalfOk = (b: { visiblePrefix: string; missingLetters: string }) => {
  const n = b.visiblePrefix.length + b.missingLetters.length;
  return b.visiblePrefix.length === Math.ceil(n / 2);
};

/** The passage as sentences, each listing whether it carries a blank. Sentence ends: . ! ? at the end of a text token or a suffix. */
export function clozeSentences(tokens: Token[]): { blanks: number; text: string }[] {
  const out: { blanks: number; text: string }[] = [];
  let cur = { blanks: 0, text: "" };
  const close = (s: string) => /[.!?]["”’)]*$/.test(s.trim());
  for (const t of tokens) {
    if (t.kind === "text") {
      // a text token may hold several sentences
      const parts = t.text.split(/(?<=[.!?]["”’)]*)\s+/);
      parts.forEach((p, i) => {
        cur.text += (cur.text ? " " : "") + p;
        if (i < parts.length - 1 || close(p)) { out.push(cur); cur = { blanks: 0, text: "" }; }
      });
    } else {
      cur.blanks++;
      cur.text += (cur.text ? " " : "") + t.visiblePrefix + "_" + (t.suffix ?? "");
      if (t.suffix && close(t.suffix)) { out.push(cur); cur = { blanks: 0, text: "" }; }
    }
  }
  if (cur.text) out.push(cur);
  return out;
}

export function racProblems(title: string, payload: unknown, scope: "passage" | "sentence"): string[] {
  const p = readAndCompletePayloadSchema.safeParse(payload);
  if (!p.success) return [`${title}: payload does not parse`];
  const tokens = p.data.passage as Token[];
  const blanks = tokens.filter((t): t is Extract<Token, { kind: "blank" }> => t.kind === "blank");
  const out: string[] = [];
  for (const b of blanks) {
    if (!secondHalfOk(b)) out.push(`${title}: blank "${b.visiblePrefix}${b.missingLetters}" is not missing its second half (${b.visiblePrefix.length} of ${b.visiblePrefix.length + b.missingLetters.length} letters show)`);
    // a capital that does NOT start a sentence marks a proper noun (the guide: unfinished words are never proper nouns or acronyms)
    const i = tokens.indexOf(b);
    const prev = tokens[i - 1];
    const sentenceStart = i === 0 || (prev?.kind === "text" ? /[.!?]["”’)]*\s*$/.test(prev.text) : /[.!?]/.test(prev?.suffix ?? ""));
    if (/^[A-Z]/.test(b.visiblePrefix) && !sentenceStart) out.push(`${title}: blank "${b.visiblePrefix}${b.missingLetters}" looks like a proper noun`);
    if (/^[A-Z]{2,}/.test(b.visiblePrefix + b.missingLetters)) out.push(`${title}: blank "${b.visiblePrefix}${b.missingLetters}" looks like an acronym`);
  }
  if (scope === "sentence") {
    if (blanks.length !== 1) out.push(`${title}: Fill in the Blanks has ${blanks.length} blanks, not 1`);
    return out;
  }
  const sents = clozeSentences(tokens);
  if (sents.length < 3) out.push(`${title}: fewer than 3 sentences`);
  if (sents[0]?.blanks) out.push(`${title}: the first sentence has a gap`);
  if (sents[sents.length - 1]?.blanks) out.push(`${title}: the last sentence has a gap`);
  tokens.forEach((t, i) => { if (t.kind === "blank" && tokens[i + 1]?.kind === "blank") out.push(`${title}: two gaps are next to each other`); });
  return out;
}

export function irProblems(title: string, payload: unknown): string[] {
  const p = irV2PayloadSchema.safeParse(payload);
  if (!p.success) return [`${title}: not the six-question shape (${p.error.issues.map((i) => i.path.join(".") + " " + i.message).join("; ")})`];
  const x = p.data;
  const out: string[] = [];
  if (x.blanks.length < 3 || x.blanks.length > 10) out.push(`${title}: ${x.blanks.length} blanks (3-10)`);
  const placeholders = (x.firstHalf.match(/\{\d+\}/g) ?? []).length;
  if (placeholders !== x.blanks.length) out.push(`${title}: ${placeholders} blanks in the text, ${x.blanks.length} in the questions`);
  const joined = `${filledFirstHalf(x)} ${missingSentence(x)} ${x.secondHalf}`;
  if (joined !== x.fullText) out.push(`${title}: the full text is not first half + missing sentence + second half`);
  for (const h of x.highlights) {
    const n = x.fullText.split(h.answer).length - 1;
    if (n !== 1) out.push(`${title}: highlight answer "${h.answer}" appears ${n} times in the text (must be exactly once)`);
    else if (x.fullText.slice(h.start, h.end) !== h.answer) out.push(`${title}: highlight offsets do not point at "${h.answer}"`);
  }
  for (const [label, c] of [["passage", x.passageQuestion], ["idea", x.idea], ["title", x.titleQuestion], ...x.blanks.map((b) => [b.id, b] as const)] as const) {
    if (!c.options.some((o) => o.id === c.correctId)) out.push(`${title}: ${label} key is not among its options`);
  }
  return out;
}

export function ilProblems(title: string, payload: unknown, isNew: boolean, voices?: { other: string; taker: string }): string[] {
  const p = interactiveListeningPayloadSchema.safeParse(payload);
  if (!p.success) return [`${title}: payload does not parse`];
  const out: string[] = [];
  const c = p.data.complete;
  if (!isCompleteV2(c)) out.push(`${title}: Listen and Complete is still dictation`);
  else {
    if (c.sentences.length < 3 || c.sentences.length > 4) out.push(`${title}: Listen and Complete has ${c.sentences.length} sentences (3-4)`);
    for (const s of c.sentences) if (!s.accept.length) out.push(`${title}: a sentence has no accepted answer`);
  }
  if (isNew) {
    if (p.data.turns.length !== 5) out.push(`${title}: ${p.data.turns.length} turns (5)`);
    for (const t of p.data.turns) if (t.options.length !== 3) out.push(`${title}: a turn has ${t.options.length} options (3)`);
  }
  if (voices && (voices.other === voices.taker || isFemale(voices.other) === isFemale(voices.taker))) out.push(`${title}: the two sides do not have two different voices`);
  return out;
}

export function isProblems(title: string, payload: unknown): string[] {
  const p = interactiveSpeakingV2Schema.safeParse(payload);
  if (!p.success) return [`${title}: not a two-topic set (${p.error.issues.map((i) => i.path.join(".") + " " + i.message).join("; ")})`];
  const n = p.data.topics.reduce((k, t) => k + (t.q4 ? 4 : 3), 0);
  const out: string[] = [];
  if (n < 6 || n > 8) out.push(`${title}: ${n} questions (6-8)`);
  if (p.data.maxSeconds !== 35) out.push(`${title}: ${p.data.maxSeconds} s per answer (35)`);
  return out;
}

const UNOFFICIAL = [/at least \d+ words/i, /\d+\s*[–-]\s*\d+\+? words/i, /typos?\b.*forgiven/i, /forgiven/i, /unscored/i];

export function rr419Problems(content: Content, ex: Export, models: ModelData): { gap: string; text: string }[] {
  const found: { gap: string; text: string }[] = [];
  const add = (gap: string, xs: string[]) => xs.forEach((text) => found.push({ gap, text }));
  let t;
  try {
    t = buildTarget(content, ex);
  } catch (e) {
    const msg = String((e as Error).message);
    return [{ gap: /^(DET-\d+):/.exec(msg)?.[1] ?? "BUILD", text: msg }];
  }
  const after = new Map<string, Row>();
  for (const r of ex.items) after.set(r.id, { ...r, ...(t.updates.find((u) => u.id === r.id)?.to ?? {}) });
  for (const c of t.creates) after.set(c.row.id, c.row);
  const active = [...after.values()].filter((r) => r.active);
  const newIds = new Set(t.creates.map((c) => c.row.id));
  const voicesOf = (id: string) => {
    const a = t.audio.filter((x) => x.itemId === id);
    return { other: a.find((x) => x.role === "other")?.voice ?? "", taker: a.find((x) => x.role === "taker")?.voice ?? "" };
  };

  for (const r of active) {
    if (r.taskType === "READ_AND_COMPLETE") add("DET-04", racProblems(r.title, r.payload, "passage"));
    if (r.taskType === "FILL_IN_THE_BLANKS") add("DET-03", racProblems(r.title, r.payload, "sentence"));
    if (r.taskType === "INTERACTIVE_READING") add("DET-09", irProblems(r.title, r.payload));
    if (r.taskType === "INTERACTIVE_LISTENING") add("DET-06", ilProblems(r.title, r.payload, newIds.has(r.id), voicesOf(r.id)));
    if (r.taskType === "INTERACTIVE_SPEAKING") add("DET-07", isProblems(r.title, r.payload));
    for (const re of UNOFFICIAL) if (re.test(`${r.prompt} ${r.guidanceNote ?? ""}`)) add("DET-16", [`${r.taskType} "${r.title}": instruction text has "${re.source}"`]);
  }
  const count = (tt: string) => active.filter((r) => r.taskType === tt).length;
  if (count("INTERACTIVE_SPEAKING") !== 5) add("DET-07", [`${count("INTERACTIVE_SPEAKING")} active Interactive Speaking sets (5)`]);
  if (count("INTERACTIVE_READING") !== 15) add("DET-09", [`${count("INTERACTIVE_READING")} active Interactive Reading sets (15)`]);
  const genres = new Set(active.filter((r) => r.taskType === "INTERACTIVE_READING").map((r) => (r.payload as { genre?: string }).genre));
  if (!genres.has("narrative") || !genres.has("expository")) add("DET-09", ["the active Interactive Reading sets do not include both a narrative and an expository passage"]);
  const kinds = active.filter((r) => r.taskType === "INTERACTIVE_LISTENING").map((r) => (r.payload as { kind?: string }).kind);
  if (kinds.filter((k) => k === "student-student").length < 5 || kinds.filter((k) => k === "student-professor").length < 5) add("DET-06", ["fewer than 5 student-student and 5 student-professor conversations"]);
  for (const r of active.filter((r) => r.taskType === "READ_THEN_SPEAK")) {
    if (Object.prototype.hasOwnProperty.call(content.readThenSpeakBullets, r.id) && !((r.payload as { bullets?: string[] }).bullets?.length)) add("DET-08", [`"${r.title}" has no bullet points`]);
  }
  // answer-position spread: a key must not sit in the same place across the bank
  const pos: number[] = [];
  for (const r of active.filter((r) => r.taskType === "INTERACTIVE_READING")) {
    const x = irV2PayloadSchema.safeParse(r.payload);
    if (!x.success) continue;
    for (const c of [x.data.passageQuestion, x.data.idea, x.data.titleQuestion, ...x.data.blanks]) pos.push(c.options.findIndex((o) => o.id === c.correctId));
  }
  if (pos.length) {
    const top = Math.max(...[0, 1, 2, 3].map((i) => pos.filter((p) => p === i).length)) / pos.length;
    if (top > 0.4) add("DET-09", [`the key sits in the same position in ${Math.round(top * 100)}% of reading questions`]);
  }
  // DET-01: every active Writing/Speaking item has its model answers, attached to ITS id (live) or its title (Pack 1)
  const WS = ["WRITE_ABOUT_THE_PHOTO", "INTERACTIVE_WRITING", "WRITING_SAMPLE", "SPEAK_ABOUT_THE_PHOTO", "READ_THEN_SPEAK", "SPEAKING_SAMPLE"];
  const ready = models.items.filter((i) => i.status === "ready");
  for (const r of active.filter((r) => WS.includes(r.taskType))) {
    // a Pack 2 item (one beta-g keyed to this live id) must be attached BY ID; only Pack 1's factory items are matched by title
    const byId = ready.find((i) => i.liveItemId === r.id);
    const pack1 = ready.find((i) => !i.liveItemId && i.packNo === 1 && i.taskType === r.taskType && i.title === r.title);
    const m = byId ?? pack1;
    if (!m) add("DET-01", [`${r.taskType} "${r.title}" (${r.id}) has no model answers attached`]);
    else {
      const want = ["SPEAK_ABOUT_THE_PHOTO", "READ_THEN_SPEAK", "SPEAKING_SAMPLE"].includes(r.taskType) ? ["130+"] : ["130+", "110", "85"];
      for (const lv of want) if (!m.answers.some((a) => a.level === lv)) add("DET-01", [`"${r.title}" is missing its ${lv} model answer`]);
    }
  }
  if (models.label !== "AlmiDET model answer (estimate), not an official Duolingo English Test score") add("DET-01", ["the model-answer label is not the required sentence"]);
  return found;
}
