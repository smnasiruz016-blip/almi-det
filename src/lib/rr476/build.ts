/**
 * RR-476 · THE NEW ITEMS. From the owner's December 2026 content pack (src/content/rr476/pack.json, kept byte for byte) and the sentences
 * written for Listen and Complete, build exactly the rows that go into the bank: their payloads, their clips and their model answers.
 * Pure and deterministic (no clock, no randomness, no database): the insert script, the audio renderer and the content gate read the SAME
 * result. Nothing here changes or removes a live row; every id starts with "rr476-".
 */
import { audioUnitsForItem } from "../det/audio-units";
import { SPEAKING_TRAIT_NAMES, WRITING_TRAIT_NAMES } from "../det/criteria";
import { hash32 } from "../rr419/hash";
import { INSTRUCTIONS } from "../rr419/instructions";
import { IL_TEXT } from "../../content/rr476/il-sentences";
import { PHOTOS } from "../../content/rr476/photos";
import type { ModelData, ModelItem } from "../factory/import";

export type Difficulty = "FOUNDATION" | "CORE" | "STRETCH";
export type Row = { id: string; taskType: string; title: string; prompt: string; payload: unknown; difficulty: Difficulty; guidanceNote: string | null; timeLimitSeconds: number; topicTag: string; active: boolean };
export type Clip = { itemId: string; seg: number; label: string; text: string; voice: string; file: string; audioUrl: string; chars: number };
export type Skipped = { id: string; text: string; why: string };
export type Built = { rows: Row[]; clips: Clip[]; models: ModelData; skipped: Skipped[] };

export const AUDIO_ROOT = "/audio/rr476";
export const RETIRED_WRITING_LABEL = "Extra practice: retired format";
/** The payload mark of a Read, Then Write item. It is stored with the Writing Sample type (no database change), but it is never served as
 *  one, never counted as one and never in a mock (src/lib/det/variants.ts). */
export const READ_THEN_WRITE = "read-then-write";

type Cefr = "B1" | "B2" | "C1" | "C2";
type Model = { band: string; text: string; word_count: number };
export type Pack = {
  read_and_select: { word: string; is_real: boolean; difficulty: Cefr; id: string }[];
  fill_in_the_blanks: { id: string; difficulty: Cefr; sentence: string; shown: string; missing: string; answer: string }[];
  read_and_complete: { id: string; difficulty: Cefr; title: string; full_text: string; display_text: string; gaps: { n: number; answer: string }[] }[];
  interactive_reading: {
    id: string; difficulty: Cefr; title?: string; genre: "narrative" | "expository"; topic: string; passage_full: string; timer_minutes: number;
    complete_the_sentences: { template: string; blanks: { n: number; options: string[]; answer_key: string; answer: string; reason?: string }[] };
    complete_the_passage: { options: string[]; answer_key: string; answer: string; reason?: string };
    highlight_the_answer: { question: string; answer_span: string; start_char: number }[];
    identify_the_idea: { options: string[]; answer_key: string; answer: string; reason?: string };
    title_the_passage: { options: string[]; answer_key: string; answer: string; reason?: string };
  }[];
  interactive_listening: {
    id: string; conversation_type: string;
    speakers: { narrator: { voice: string }; other: { name: string; role: string; gender: "F" | "M"; voice: string } };
    scenario_audio_script: string;
    listen_and_respond: { n: number; speaker_line: string; options: string[]; answer_key: string; answer: string; reason: string }[];
    summarize_the_conversation: { model_summary: string };
  }[];
  interactive_speaking: { id: string; pair_id: string; topic: string; opening: { question: string; model_answer: string }; follow_up_pool: { n: number; question: string; model_answer: string }[] }[];
  read_then_write: { id: string; title: string; prompt: string; models: Model[] }[];
  interactive_writing: { id: string; title: string; part1: { prompt: string; models: Model[] }; part2: { follow_up: string; models: Model[] } }[];
  writing_sample: { id: string; title: string; prompt: string; models: Model[] }[];
  read_then_speak: { id: string; title: string; prompt: string; bullets: string[]; models: Model[] }[];
  speaking_sample: { id: string; title: string; prompt: string; models: Model[] }[];
};

const LEVEL: Record<Cefr, Difficulty> = { B1: "FOUNDATION", B2: "CORE", C1: "STRETCH", C2: "STRETCH" };
const two = (n: number) => String(n).padStart(2, "0");
const rid = (kind: string, n: number) => `rr476-${kind}-${two(n)}`;
const num = (id: string) => Number(/(\d+)$/.exec(id)?.[1] ?? 0);
const letter = (k: string) => "ABCDEFGH".indexOf(k);

/** The free Edge voices that exist today (checked 19 Dec 2026). The pack names four voices Microsoft has since withdrawn; each is replaced
 *  by a voice of the same gender and the same accent. */
export const VOICE_NOW: Record<string, string> = {
  "en-GB-SoniaNeural": "en-GB-HollieNeural",
  "en-GB-LibbyNeural": "en-GB-HollieNeural",
  "en-GB-RyanNeural": "en-GB-OliverNeural",
  "en-AU-WilliamNeural": "en-AU-WilliamMultilingualNeural",
};
export const voiceNow = (v: string) => VOICE_NOW[v] ?? v;
/** Narrators: another accent than the speaker, and never the same voice. */
const NARRATORS = ["en-US-AriaNeural", "en-GB-OliverNeural", "en-US-AndrewNeural", "en-GB-HollieNeural"] as const;
const INTERVIEWERS = ["en-US-JennyNeural", "en-GB-OliverNeural", "en-AU-NatashaNeural", "en-US-GuyNeural", "en-GB-HollieNeural", "en-CA-LiamNeural", "en-US-AvaNeural", "en-AU-WilliamMultilingualNeural", "en-CA-ClaraNeural", "en-US-BrianNeural"] as const;
export const VOICES_USED = new Set<string>([...NARRATORS, ...INTERVIEWERS]);

/** Split a word the way the bank does: the first half shown, rounded up. */
export const half = (w: string) => ({ visiblePrefix: w.slice(0, Math.ceil(w.length / 2)), missingLetters: w.slice(Math.ceil(w.length / 2)) });

type Token = { kind: "text"; text: string } | { kind: "blank"; id: string; visiblePrefix: string; missingLetters: string; suffix?: string };
/** The pack's shown text ("When a forager ret____ to t__ hive") plus its gap list, as the composer's tokens. */
export function clozeTokens(display: string, answers: string[]): Token[] {
  const out: Token[] = [];
  let k = 0, at = 0;
  for (const m of display.matchAll(/[A-Za-z]+_+/g)) {
    const before = display.slice(at, m.index).trim();
    if (before) out.push({ kind: "text", text: before });
    const answer = answers[k++];
    const rest = display.slice(m.index + m[0].length);
    const suffix = /^[^\sA-Za-z_]+/.exec(rest)?.[0] ?? "";
    out.push({ kind: "blank", id: `b${k}`, ...half(answer), ...(suffix ? { suffix } : {}) });
    at = m.index + m[0].length + suffix.length;
  }
  const tail = display.slice(at).trim();
  if (tail) out.push({ kind: "text", text: tail });
  return out;
}
export const tokensToText = (ts: Token[]) => ts.map((t) => (t.kind === "text" ? t.text : `${t.visiblePrefix}${t.missingLetters}${t.suffix ?? ""}`)).join(" ");

const choice = (options: string[], key: string) => ({ options: options.map((text, i) => ({ id: `o${i + 1}`, text })), correctId: `o${letter(key) + 1}` });

const sentences = (s: string) => s.split(/(?<=[.!?])\s+/).map((x) => x.trim()).filter(Boolean);
const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

/** Sentences in the pack that are almost a live item: left out, so no learner meets the same sentence twice. */
export const NEAR_LIVE: Record<string, string> = {
  "FIB-04": "almost the live Listen and Type sentence about a train delayed by heavy rain",
  "FIB-07": "almost the live Listen and Type sentence about a doctor's advice to rest",
};

/** Pack words marked as invented that the word list of gate:degame knows as real (strift: an old word for strife). */
export const NOT_INVENTED: ReadonlySet<string> = new Set(["strift"]);
/** Another word of the same length that is just as right in the sentence: "Their remarkable resiliency allowed …". */
export const ALSO_RIGHT: Record<string, string[]> = { "FIB-40": ["iency"] };

/** RR-495: the pack spells the American way, but a learner who writes the British form of the same length ("recognise" for
 *  "recognize") has the word right. Returns those missing-letter forms for one blank (none when the form changes the shown letters). */
export function britishForms(visiblePrefix: string, missingLetters: string): string[] {
  const word = visiblePrefix + missingLetters;
  const out = new Set<string>();
  for (const [from, to] of [[/iz(e|ed|es|ing|ation|ations|er|ers)$/i, "is$1"], [/yz(e|ed|es|ing|er|ers)$/i, "ys$1"], [/^gray/i, "grey"]] as const) {
    const v = word.replace(from, to);
    if (v !== word && v.toLowerCase().startsWith(visiblePrefix.toLowerCase())) out.add(v.slice(visiblePrefix.length));
  }
  return [...out];
}
const withBritish = <T extends { kind: string }>(t: T): T => {
  if (t.kind !== "blank") return t;
  const b = t as unknown as { visiblePrefix: string; missingLetters: string; alsoAccept?: string[] };
  const extra = britishForms(b.visiblePrefix, b.missingLetters).filter((x) => !(b.alsoAccept ?? []).includes(x));
  return extra.length ? ({ ...t, alsoAccept: [...(b.alsoAccept ?? []), ...extra] } as T) : t;
};

export function build(pack: Pack, liveWords: ReadonlySet<string>): Built {
  const rows: Row[] = [];
  const models: ModelItem[] = [];
  const skipped: Skipped[] = [];
  const voices = new Map<string, (seg: number) => string>();
  const add = (r: Omit<Row, "prompt" | "guidanceNote" | "active" | "timeLimitSeconds"> & Partial<Row>) => {
    const row: Row = { ...INSTRUCTIONS(r.taskType, r.title), timeLimitSeconds: 0, active: true, ...r };
    rows.push(row);
    return row;
  };
  const addModels = (row: Row, parts: { label: string | null; models: Model[] }[]) => {
    const levels = [["~150", "130+"], ["~125", "110"], ["~95", "85"]] as const;
    models.push({
      id: row.id, packNo: 476, key: row.id, kind: "RR476" as ModelItem["kind"], taskType: row.taskType, title: row.title, titleFrom: "pack", liveItemId: row.id, status: "ready", pendingReason: null,
      prompt: {} as ModelItem["prompt"], imageDescription: null, script: [], sharedNotes: null, provenance: { author: "AlmiDET content pack", date: "2026-12", file: "DET_pack_2026-12.json" },
      answers: levels.map(([band, level]) => {
        const ps = parts.map((p) => ({ label: p.label, text: p.models.find((m) => m.band === band)!.text }));
        const text = ps.map((p) => p.text).join("\n\n");
        return { level, parts: ps, text, wordCount: words(text), partWords: ps.length > 1 ? ps.map((p) => words(p.text)) : null, notes: null, withMistakes: false };
      }) as ModelItem["answers"],
    });
  };

  // Read and Select: the live task draws words one at a time from every active item, by level. New words only, in sets of about eight.
  const fresh = pack.read_and_select.filter((w) => {
    const dup = liveWords.has(w.word.toLowerCase());
    const real = NOT_INVENTED.has(w.word.toLowerCase()) && !w.is_real;
    if (dup) skipped.push({ id: w.id, text: w.word, why: "the word is already in the live bank" });
    else if (real) skipped.push({ id: w.id, text: w.word, why: "marked invented, but it is a real English word" });
    return !dup && !real;
  });
  const LEVEL_NAME: Record<Difficulty, string> = { FOUNDATION: "B1", CORE: "B2", STRETCH: "C1–C2" };
  let rs = 0;
  for (const d of ["FOUNDATION", "CORE", "STRETCH"] as const) {
    const mine = fresh.filter((w) => LEVEL[w.difficulty] === d);
    const real = mine.filter((w) => w.is_real), fake = mine.filter((w) => !w.is_real);
    const sets = Math.round(mine.length / 8);
    for (let s = 0; s < sets; s++) {
      const set = [...real.filter((_, i) => i % sets === s), ...fake.filter((_, i) => i % sets === s)].sort((a, b) => hash32(a.word) - hash32(b.word));
      rs++;
      add({ id: rid("rs", rs), taskType: "READ_AND_SELECT", title: `Words, ${LEVEL_NAME[d]}, set ${s + 1}`, difficulty: d, topicTag: "vocabulary", payload: { words: set.map((w, i) => ({ id: `w${i + 1}`, text: w.word, real: w.is_real })) } });
    }
  }

  for (const f of pack.fill_in_the_blanks) {
    if (NEAR_LIVE[f.id]) { skipped.push({ id: f.id, text: f.sentence, why: NEAR_LIVE[f.id] }); continue; }
    const at = f.sentence.search(new RegExp(`\\b${f.answer}\\b`));
    if (at < 0) throw new Error(`${f.id}: the answer is not in the sentence`);
    const display = `${f.sentence.slice(0, at)}${half(f.answer).visiblePrefix}___${f.sentence.slice(at + f.answer.length)}`;
    add({ id: rid("fib", num(f.id)), taskType: "FILL_IN_THE_BLANKS", title: `Sentence ${num(f.id)}, ${f.difficulty}`, difficulty: LEVEL[f.difficulty], topicTag: "general", payload: { passage: clozeTokens(display, [f.answer]).map((t) => (t.kind === "blank" && ALSO_RIGHT[f.id] ? { ...t, alsoAccept: ALSO_RIGHT[f.id] } : t)).map(withBritish) } });
  }

  for (const r of pack.read_and_complete) {
    const passage = clozeTokens(r.display_text, r.gaps.map((g) => g.answer));
    if (tokensToText(passage) !== r.full_text) throw new Error(`${r.id}: the gaps do not rebuild the text`);
    add({ id: rid("rac", num(r.id)), taskType: "READ_AND_COMPLETE", title: r.title, difficulty: LEVEL[r.difficulty], topicTag: "general", payload: { passage: passage.map(withBritish) } });
  }

  for (const r of pack.interactive_reading) {
    const [first, second] = r.complete_the_sentences.template.split(" [MISSING SENTENCE] ");
    if (second === undefined) throw new Error(`${r.id}: no missing sentence in the template`);
    const blanks = r.complete_the_sentences.blanks;
    const inFirst = blanks.filter((b) => first.includes(`{${b.n}}`));
    // Question 1 shows only the first half. Three sets have two of their word gaps there; the 2026 format asks for three or more, so the
    // third gap is made from a word of the first half (EXTRA_GAP), and the pack's gaps in the second half are filled in.
    const extra = EXTRA_GAP[r.id];
    let firstHalf = first;
    const gaps = inFirst.map((b) => ({ word: b.answer, options: b.options, key: b.answer_key, at: first.indexOf(`{${b.n}}`), mark: `{${b.n}}` }));
    if (extra) {
      const at = firstHalf.indexOf(extra.around);
      if (at < 0 || firstHalf.indexOf(extra.around, at + 1) >= 0) throw new Error(`${r.id}: the extra gap's place is not unique`);
      const w = at + extra.around.indexOf(extra.options[extra.correct]);
      firstHalf = `${firstHalf.slice(0, w)}{x}${firstHalf.slice(w + extra.options[extra.correct].length)}`;
      gaps.push({ word: extra.options[extra.correct], options: extra.options, key: "ABCD"[extra.correct], at: w, mark: "{x}" });
    }
    gaps.sort((a, b) => firstHalf.indexOf(a.mark) - firstHalf.indexOf(b.mark));
    gaps.forEach((g, i) => { firstHalf = firstHalf.replace(g.mark, `{#${i + 1}}`); });
    firstHalf = firstHalf.replace(/\{#(\d+)\}/g, "{$1}");
    const secondHalf = blanks.reduce((t, b) => t.replace(`{${b.n}}`, () => b.answer), second);
    const why = (xs: (string | undefined)[]) => xs.filter(Boolean).join(" ");
    const reasons = Object.fromEntries(Object.entries({ blanks: why(inFirst.map((b) => b.reason)), passage: why([r.complete_the_passage.reason]), idea: why([r.identify_the_idea.reason]), title: why([r.title_the_passage.reason]) }).filter(([, v]) => v));
    add({
      id: rid("ir", num(r.id)), taskType: "INTERACTIVE_READING", title: r.topic, difficulty: LEVEL[r.difficulty], topicTag: r.genre, timeLimitSeconds: r.timer_minutes * 60,
      payload: {
        version: 2, genre: r.genre, minutes: r.timer_minutes, fullText: r.passage_full, firstHalf, secondHalf,
        blanks: gaps.map((g, i) => ({ id: `c${i + 1}`, ...choice(g.options, g.key) })),
        passageQuestion: choice(r.complete_the_passage.options, r.complete_the_passage.answer_key),
        highlights: r.highlight_the_answer.map((h, i) => ({ id: `h${i + 1}`, question: h.question, answer: h.answer_span, start: h.start_char, end: h.start_char + h.answer_span.length })),
        idea: choice(r.identify_the_idea.options, r.identify_the_idea.answer_key),
        titleQuestion: choice(r.title_the_passage.options, r.title_the_passage.answer_key),
        ...(Object.keys(reasons).length ? { reasons } : {}),
      },
    });
  }

  for (const c of pack.interactive_listening) {
    const [title, setting, youAre, sents] = IL_TEXT[c.id];
    const other = voiceNow(c.speakers.other.voice);
    const female = c.speakers.other.gender === "F";
    // a narrator of the other gender, so the situation and the conversation are two clearly different people
    const narrator = NARRATORS.filter((v) => ["en-US-AriaNeural", "en-GB-HollieNeural"].includes(v) !== female)[num(c.id) % 2];
    const row = add({
      id: rid("il", num(c.id)), taskType: "INTERACTIVE_LISTENING", title, difficulty: "CORE", topicTag: "conversation",
      payload: {
        kind: c.conversation_type,
        takerVoiced: false,
        scenario: { register: c.conversation_type === "student-student" ? "casual" : "polite", setting, speakerName: c.speakers.other.name, youAre },
        complete: { seg: "scenario", script: c.scenario_audio_script, sentences: sents.map(([before, after, accept]) => ({ before, after, accept })) },
        turns: c.listen_and_respond.map((t, i) => ({ seg: `turn-${i + 1}`, line: t.speaker_line, options: t.options, correct: letter(t.answer_key), reason: t.reason })),
        summarize: { prompt: "In your own words, summarize the conversation you just had.", reference: c.summarize_the_conversation.model_summary, keyPoints: sentences(c.summarize_the_conversation.model_summary) },
      },
    });
    voices.set(row.id, (seg) => (seg === 0 ? narrator : other));
  }

  const pairs = [...new Set(pack.interactive_speaking.map((t) => t.pair_id))];
  const SHAPES = [[4, 3], [3, 4], [4, 4], [3, 3]] as const;
  pairs.forEach((pair, i) => {
    const ts = pack.interactive_speaking.filter((t) => t.pair_id === pair);
    const shape = SHAPES[i % SHAPES.length];
    const title = ts.map((t, k) => (k ? t.topic.charAt(0).toLowerCase() + t.topic.slice(1) : t.topic)).join(" and ");
    const row = add({
      id: rid("is", num(pair)), taskType: "INTERACTIVE_SPEAKING", title, difficulty: "CORE", topicTag: "interview",
      payload: {
        version: 3, title, register: "conversational", maxSeconds: 35,
        topics: ts.map((t, k) => ({ topic: t.topic, turns: shape[k], opening: { q: t.opening.question, model: t.opening.model_answer }, pool: t.follow_up_pool.map((x) => ({ q: x.question, model: x.model_answer })) })),
        rubric: { traits: [...SPEAKING_TRAIT_NAMES], reference: `Each answer responds to the question that was asked, gives a reason or an example, and keeps going for most of its 35 seconds. For example: ${ts.map((t) => t.opening.model_answer).join(" ")}` },
      },
    });
    voices.set(row.id, () => INTERVIEWERS[i % INTERVIEWERS.length]);
  });

  const writing = { traits: [...WRITING_TRAIT_NAMES] }, speaking = { traits: [...SPEAKING_TRAIT_NAMES] };
  const strong = (ms: Model[]) => ms.find((m) => m.band === "~150")!.text;
  for (const w of pack.interactive_writing) {
    const row = add({ id: rid("iw", num(w.id)), taskType: "INTERACTIVE_WRITING", title: w.title, difficulty: "CORE", topicTag: "opinion", payload: { topic: w.title, register: "general", part1: { prompt: w.part1.prompt, minWords: 40 }, part2: { prompt: w.part2.follow_up, minWords: 25 }, rubric: { ...writing, reference: `A strong answer, for example. Part 1: ${strong(w.part1.models)} Part 2: ${strong(w.part2.models)}` } } });
    addModels(row, [{ label: "Part 1", models: w.part1.models }, { label: "Part 2", models: w.part2.models }]);
  }
  for (const w of pack.writing_sample) {
    const row = add({ id: rid("ws", num(w.id)), taskType: "WRITING_SAMPLE", title: w.title, difficulty: "CORE", topicTag: "opinion", payload: { category: "general", topic: w.title, prompt: w.prompt, targetWords: "as much as you can in 5 minutes", rubric: { ...writing, reference: `A strong answer, for example: ${strong(w.models)}` } } });
    addModels(row, [{ label: null, models: w.models }]);
  }
  for (const w of pack.read_then_write) {
    const row = add({
      id: rid("rtw", num(w.id)), taskType: "WRITING_SAMPLE", title: w.title, difficulty: "CORE", topicTag: READ_THEN_WRITE,
      prompt: "Read the question, then write your answer. You have 5 minutes.",
      guidanceNote: `${RETIRED_WRITING_LABEL}. The 2026 test does not have this task, and it never appears in an AlmiDET full test. It is good practice for the first part of Interactive Writing.`,
      payload: { variant: READ_THEN_WRITE, category: "general", topic: w.title, prompt: w.prompt, targetWords: "as much as you can in 5 minutes", rubric: { ...writing, reference: `A strong answer, for example: ${strong(w.models)}` } },
    });
    addModels(row, [{ label: null, models: w.models }]);
  }
  for (const s of pack.read_then_speak) {
    const row = add({ id: rid("rts", num(s.id)), taskType: "READ_THEN_SPEAK", title: s.title, difficulty: "CORE", topicTag: "personal", payload: { prompt: s.prompt, bullets: s.bullets, rubric: { ...speaking, reference: `A strong answer, for example: ${strong(s.models)}` } } });
    addModels(row, [{ label: null, models: s.models }]);
  }
  for (const s of pack.speaking_sample) {
    const row = add({ id: rid("ss", num(s.id)), taskType: "SPEAKING_SAMPLE", title: s.title, difficulty: "CORE", topicTag: "opinion", payload: { category: "general", prompt: s.prompt, rubric: { ...speaking, reference: `A strong answer, for example: ${strong(s.models)}` } } });
    addModels(row, [{ label: null, models: s.models }]);
  }

  // Photo tasks: only where a real photo was found and looked at; its models describe that photo.
  for (const p of PHOTOS) {
    const write = p.task === "write";
    const row = add({
      id: rid(write ? "watp" : "satp", p.n), taskType: write ? "WRITE_ABOUT_THE_PHOTO" : "SPEAK_ABOUT_THE_PHOTO", title: p.title, difficulty: "CORE", topicTag: "everyday",
      payload: write ? { imageUrl: p.imageUrl, imageAlt: p.alt, minWords: 50 } : { imageUrl: p.imageUrl, imageAlt: p.alt, prepSeconds: 20, speakSeconds: 90 },
    });
    addModels(row, [{ label: null, models: [{ band: "~95", text: p.models[0], word_count: 0 }, { band: "~125", text: p.models[1], word_count: 0 }, { band: "~150", text: p.models[2], word_count: 0 }] }]);
  }

  const clips = rows.flatMap((r) =>
    audioUnitsForItem(r.taskType, r.payload).map((u) => {
      const file = `${r.taskType.toLowerCase()}/${r.id}/${u.seg}.mp3`;
      return { itemId: r.id, seg: u.seg, label: u.label, text: u.text, voice: voices.get(r.id)!(u.seg), file, audioUrl: `${AUDIO_ROOT}/${file}`, chars: u.text.length };
    }),
  );
  return {
    rows, clips, skipped,
    models: { schema: 1, label: "AlmiDET model answer (estimate), not an official Duolingo English Test score", trademark: "Duolingo and the Duolingo English Test are trademarks of Duolingo, Inc. AlmiDET is not affiliated with Duolingo.", items: models },
  };
}

/** The third word gap for the three reading sets whose first half held only two. `around` is the place; the right word is options[correct]. */
export const EXTRA_GAP: Record<string, { around: string; options: string[]; correct: number }> = {
  "IR-22": { around: "has, however, expanded the scale", options: ["exhausted", "expanded", "exported", "explained"], correct: 1 },
  "IR-24": { around: "Several inventors were working", options: ["investors", "instructors", "inventors", "inspectors"], correct: 2 },
  "IR-36": { around: "people with limited skill", options: ["limited", "admired", "repeated", "supported"], correct: 0 },
};
