/**
 * RR-419 · THE TARGET. From the pinned inputs (beta-g's DET_RR419_content.json, checked by md5) and the 27 Nov production export, build
 * exactly what the AlmiDET bank must look like after the owner's write: every in-place update (with the row it replaces), every new
 * row, every row made inactive, and every audio row. Pure and deterministic (no clock, no randomness, no database), so the owner's
 * script, the local-Postgres test, the content gates and the audio renderer all read the SAME plan.
 *
 * Nothing in here writes. Nothing is ever deleted: a retired item is made inactive (its attempts stay).
 */
import { AUDIO_ROOT_URL, voiceFor, type VoiceRole } from "./voices";
import { hash32 } from "./hash";
import { interactiveListeningPayloadSchema } from "../det/tasks/interactive-listening";
import { interactiveSpeakingV2Schema } from "../det/tasks/interactive-speaking";
import { irV2PayloadSchema } from "../det/tasks/interactive-reading-v2";
import { audioUnitsForItem } from "../det/audio-units";
import { WRITING_TRAIT_NAMES, SPEAKING_TRAIT_NAMES } from "../det/criteria";
import { INSTRUCTIONS, EXTRA_PRACTICE_NOTE } from "./instructions";

export type Row = {
  id: string;
  taskType: string;
  title: string;
  prompt: string;
  payload: unknown;
  difficulty: "FOUNDATION" | "CORE" | "STRETCH";
  guidanceNote: string | null;
  timeLimitSeconds: number;
  topicTag: string;
  active: boolean;
};
export type ExportRow = Row & { createdAt: string };
export type ExportAudio = { itemId: string; seg: number; audioUrl: string; durationSec: number; chars: number; voice: string };
export type Export = { exportedAt: string; items: ExportRow[]; audio: ExportAudio[] };

/** The fields an in-place update may change, and the only ones the owner's write compares. */
export const UPDATABLE = ["title", "prompt", "payload", "guidanceNote", "timeLimitSeconds", "active"] as const;
export type Fields = Pick<Row, (typeof UPDATABLE)[number]>;

export type Gap = "DET-01" | "DET-02" | "DET-03" | "DET-04" | "DET-05" | "DET-06" | "DET-07" | "DET-08" | "DET-09" | "DET-11" | "DET-12" | "DET-16";
export type Update = { gap: Gap; id: string; taskType: string; title: string; from: Fields; to: Fields; why: string[] };
export type Create = { gap: Gap; row: Row };
export type AudioRow = { itemId: string; seg: number; label: string; text: string; role: VoiceRole; voice: string; file: string; audioUrl: string; chars: number; from: ExportAudio | null; durationSec?: number };
export type Target = { updates: Update[]; creates: Create[]; audio: AudioRow[]; activeBefore: Record<string, number>; activeAfter: Record<string, number> };

// ------------------------------------------------------------------ helpers ----

/** Key order does not matter (jsonb reorders keys): compare by content. */
export const canon = (v: unknown): string =>
  Array.isArray(v)
    ? `[${v.map(canon).join(",")}]`
    : v && typeof v === "object"
      ? `{${Object.keys(v as object).filter((k) => (v as Record<string, unknown>)[k] !== undefined).sort().map((k) => `${JSON.stringify(k)}:${canon((v as Record<string, unknown>)[k])}`).join(",")}}`
      : JSON.stringify(v ?? null);

export const fieldsOf = (r: Pick<Row, (typeof UPDATABLE)[number]>): Fields => ({ title: r.title, prompt: r.prompt, payload: r.payload, guidanceNote: r.guidanceNote, timeLimitSeconds: r.timeLimitSeconds, active: r.active });
export const sameFields = (a: Fields, b: Fields) => UPDATABLE.every((k) => canon(a[k]) === canon(b[k]));

export { hash32 };

/**
 * The content is authored with the right option FIRST everywhere (correct: 0). Shown as authored, "always pick the first" would score
 * 100%. So each question's options are ROTATED so the key lands at a position chosen by a per-question hash. Deterministic: the same
 * input always gives the same order, and the gate measures the spread.
 */
export function placeKey(options: string[], correct: number, seed: string): { options: { id: string; text: string }[]; correctId: string } {
  const n = options.length;
  const target = hash32(seed) % n;
  const shift = (((correct - target) % n) + n) % n;
  const order = Array.from({ length: n }, (_, i) => (i + shift) % n);
  const out = order.map((authored, pos) => ({ id: `o${pos + 1}`, text: options[authored] }));
  return { options: out, correctId: `o${order.indexOf(correct) + 1}` };
}

const bandDifficulty = (band: string): Row["difficulty"] => (band === "A" || band === "FOUNDATION" ? "FOUNDATION" : band === "C" || band === "STRETCH" ? "STRETCH" : "CORE");
const titleBand = (title: string) => (/—\s*([ABC])\d+\s*$/.exec(title)?.[1] ?? "B");

// --------------------------------------------------------------- the content ----

type Content = {
  readAndSelect: { words: { text: string; real: boolean; band: string; fromItem: string }[] };
  readAndComplete: { title: string; payload: unknown; id?: string; mode: string }[];
  fillInTheBlanks: { title: string; payload: unknown; id?: string; mode: string; word: string }[];
  listenAndType: { new: { title: string; sentence: string; band: string }[]; guidanceFix: string };
  interactiveListening: {
    liveListenAndComplete: Record<string, { sentence: string; accept: string[] }[]>;
    new: { title: string; kind: string; scenario: { youAre: string; setting: string; register: string; speakerName: string }; script: string; complete: [string, string][]; turns: { opener?: boolean; line?: string; options: string[] }[]; keyPoints: string[]; reference: string }[];
  };
  interactiveSpeaking: { sets: { title: string; topics: { fromItem: string; topic: string; q1: string; q2: string; q3: { harder: string; easier: string }; q4?: { harder: string; easier: string } }[] }[] };
  readThenSpeakBullets: Record<string, string[]>;
  interactiveReading: {
    new: {
      title: string; genre: string; band: string;
      completeTheSentences: { text: string; blanks: { id: string; options: string[]; correct: number }[] };
      completeThePassage: { options: string[]; correct: number };
      secondHalf: string;
      highlight: { question: string; answer: string }[];
      identifyTheIdea: { options: string[]; correct: number };
      titleThePassage: { options: string[]; correct: number };
      fullText: string; words: number;
    }[];
    replaces: string[];
  };
};

/** "Leo is organizing a [surprise party] for Mia." → before / after, and the bracketed part is the first accepted answer. */
export function splitSentence(s: string): { before: string; after: string; inBrackets: string } {
  const m = /^(.*)\[([^\]]+)\](.*)$/.exec(s);
  if (!m) throw new Error(`Listen and Complete sentence has no [missing part]: ${s}`);
  return { before: m[1], after: m[3], inBrackets: m[2] };
}

const uniq = (xs: string[]) => [...new Set(xs.map((x) => x.trim()).filter(Boolean))];

/** Interactive Reading, RR-419 shape (DET-09): the six questions in the official order, keys rotated, highlight spans located once. */
export function buildIRPayload(n: Content["interactiveReading"]["new"][number]) {
  const seed = (q: string) => `${n.title}|${q}`;
  const blanks = n.completeTheSentences.blanks.map((b) => ({ id: b.id, ...placeKey(b.options, b.correct, seed(b.id)) }));
  const fullText = n.fullText;
  const highlights = n.highlight.map((h, i) => {
    const start = fullText.indexOf(h.answer);
    return { id: `h${i + 1}`, question: h.question, answer: h.answer, start, end: start < 0 ? -1 : start + h.answer.length };
  });
  return {
    version: 2 as const,
    genre: n.genre,
    firstHalf: n.completeTheSentences.text,
    blanks,
    passageQuestion: placeKey(n.completeThePassage.options, n.completeThePassage.correct, seed("passage")),
    secondHalf: n.secondHalf,
    fullText,
    highlights,
    idea: placeKey(n.identifyTheIdea.options, n.identifyTheIdea.correct, seed("idea")),
    titleQuestion: placeKey(n.titleThePassage.options, n.titleThePassage.correct, seed("title")),
    minutes: n.words >= 150 ? 8 : 7,
  };
}

// --------------------------------------------------------------- the build ----

const IDS = {
  rac: (i: number) => `rr419-rac-${String(i + 1).padStart(2, "0")}`,
  fib: (i: number) => `rr419-fib-${String(i + 1).padStart(2, "0")}`,
  lat: (i: number) => `rr419-lat-${String(i + 1).padStart(2, "0")}`,
  il: (i: number) => `rr419-il-${String(i + 1).padStart(2, "0")}`,
  is: (i: number) => `rr419-is-${String(i + 1).padStart(2, "0")}`,
  ir: (i: number) => `rr419-ir-${String(i + 1).padStart(2, "0")}`,
};

/** The three live conversations that are academic (DET-06): with the 7 new ones, 5 student-student and 5 student-professor exist. */
export const LIVE_IL_KIND: Record<string, string> = {
  cmsvam5cz0020qozg4p09xlmn: "student-student", // Group project — booking the study room
  cmsvam5d00024qozgfglxtddh: "student-professor", // Professor office hours
  cmsvam5d0002bqozgixon4lzi: "student-professor", // Course-registration clash
};

export function buildTarget(content: Content, ex: Export): Target {
  const live = new Map(ex.items.map((r) => [r.id, r]));
  const updates = new Map<string, Update>();
  const creates: Create[] = [];

  /** Record (or extend) an in-place change of a live row. Several gaps may touch one row; the row is written once. */
  const change = (gap: Gap, id: string, why: string, f: (to: Fields) => Fields) => {
    const l = live.get(id);
    if (!l) throw new Error(`${gap}: live item ${id} is not in the export`);
    const u = updates.get(id) ?? { gap, id, taskType: l.taskType, title: l.title, from: fieldsOf(l), to: fieldsOf(l), why: [] };
    u.to = f(structuredClone(u.to));
    u.why.push(`${gap} ${why}`);
    updates.set(id, u);
  };
  const create = (gap: Gap, row: Row) => creates.push({ gap, row });
  const ins = (taskType: string, title = "") => INSTRUCTIONS(taskType, title);

  // DET-02 · Read and Select: the 144 live words, "sceptical" → "skeptical" in place; the run format is code (one word at a time).
  for (const w of content.readAndSelect.words) {
    const l = live.get(w.fromItem)!;
    const p = l.payload as { words: { id: string; text: string; real: boolean }[] };
    if (!p.words.some((x) => x.text === w.text)) {
      const old = p.words.find((x) => x.text.replace("sc", "sk") === w.text);
      if (!old) throw new Error(`DET-02: ${w.text} not found in ${w.fromItem}`);
      change("DET-02", w.fromItem, `"${old.text}" → "${w.text}" (American spelling)`, (to) => {
        const pp = to.payload as typeof p;
        pp.words = pp.words.map((x) => (x.id === old.id ? { ...x, text: w.text } : x));
        return to;
      });
    }
  }

  // DET-04 · Read and Complete: 18 replaced in place (same id, same title), 7 new.
  let racNew = 0;
  for (const r of content.readAndComplete) {
    if (r.id) {
      change("DET-04", r.id, "passage replaced (first and last sentences without gaps, gaps never adjacent)", (to) => ({ ...to, payload: r.payload }));
    } else {
      create("DET-04", { id: IDS.rac(racNew++), taskType: "READ_AND_COMPLETE", title: r.title, ...ins("READ_AND_COMPLETE"), payload: r.payload, difficulty: bandDifficulty(titleBand(r.title)), timeLimitSeconds: 0, topicTag: "general", active: true });
    }
  }

  // DET-03 · Fill in the Blanks: 18 updated in place (second half missing), 22 new.
  let fibNew = 0;
  for (const r of content.fillInTheBlanks) {
    if (r.id) change("DET-03", r.id, "re-split: the second half of the word is missing", (to) => ({ ...to, payload: r.payload }));
    else create("DET-03", { id: IDS.fib(fibNew++), taskType: "FILL_IN_THE_BLANKS", title: r.title, ...ins("FILL_IN_THE_BLANKS"), payload: r.payload, difficulty: bandDifficulty(titleBand(r.title)), timeLimitSeconds: 0, topicTag: "general", active: true });
  }

  // DET-05 · Listen and Type: 22 new sentences (guidance fixed for every item below, DET-16).
  content.listenAndType.new.forEach((s, i) =>
    create("DET-05", { id: IDS.lat(i), taskType: "LISTEN_AND_TYPE", title: s.title, ...ins("LISTEN_AND_TYPE"), payload: { sentence: s.sentence }, difficulty: bandDifficulty(s.band), timeLimitSeconds: 0, topicTag: "general", active: true }),
  );

  // DET-06 · Interactive Listening: the 12 live items get the official Listen and Complete (their scenario clip keeps its words), and
  // 7 new academic conversations.
  for (const [id, sents] of Object.entries(content.interactiveListening.liveListenAndComplete)) {
    const l = live.get(id)!;
    const p = l.payload as { complete: { seg: string; text: (string | { missing: string })[]; audioScript?: string } };
    const script = (p.complete.audioScript ?? p.complete.text.map((c) => (typeof c === "string" ? c : c.missing)).join("")).trim();
    change("DET-06", id, "Listen and Complete: 3 sentences about the scenario (the idea is scored); replayable", (to) => {
      const pp = to.payload as Record<string, unknown>;
      pp.complete = {
        seg: "scenario",
        script,
        sentences: sents.map((s) => {
          const sp = splitSentence(s.sentence);
          return { before: sp.before, after: sp.after, accept: uniq([sp.inBrackets, ...s.accept]) };
        }),
      };
      if (LIVE_IL_KIND[id]) pp.kind = LIVE_IL_KIND[id];
      return to;
    });
  }
  content.interactiveListening.new.forEach((c, i) => {
    const payload = {
      kind: c.kind,
      scenario: c.scenario,
      complete: {
        seg: "scenario",
        script: c.script,
        sentences: c.complete.map(([sentence, accept]) => {
          const sp = splitSentence(sentence);
          return { before: sp.before, after: sp.after, accept: uniq([sp.inBrackets, ...accept.split(";")]) };
        }),
      },
      turns: c.turns.map((t, ti) => ({
        seg: t.opener ? null : `turn-${ti + 1}`,
        ...(t.opener ? { opener: true } : {}),
        line: t.opener ? null : (t.line ?? null),
        options: t.options,
        correct: 0,
      })),
      summarize: { prompt: "In your own words, summarize the conversation you just had.", reference: c.reference, keyPoints: c.keyPoints },
    };
    create("DET-06", { id: IDS.il(i), taskType: "INTERACTIVE_LISTENING", title: c.title, ...ins("INTERACTIVE_LISTENING"), payload, difficulty: "CORE", timeLimitSeconds: 0, topicTag: "conversation", active: true });
  });

  // DET-07 · Interactive Speaking: 5 two-topic sets (new rows); the 10 single-topic items become inactive.
  const isOld = new Set<string>();
  content.interactiveSpeaking.sets.forEach((s, i) => {
    const refs = s.topics.map((t) => {
      const l = live.get(t.fromItem)!;
      isOld.add(t.fromItem);
      return `${t.topic}: ${(l.payload as { rubric: { reference: string } }).rubric.reference}`;
    });
    const payload = {
      version: 2,
      title: s.title,
      register: "conversational",
      maxSeconds: 35,
      topics: s.topics.map((t) => ({ topic: t.topic, q1: t.q1, q2: t.q2, q3: t.q3, ...(t.q4 ? { q4: t.q4 } : {}) })),
      rubric: { traits: SPEAKING_TRAIT_NAMES, reference: refs.join(" ") },
    };
    const shape = interactiveSpeakingV2Schema.safeParse(payload);
    if (!shape.success) throw new Error(`DET-07: "${s.title}" is not a two-topic set (${shape.error.issues.slice(0, 2).map((x) => `${x.path.join(".")} ${x.message}`).join("; ")})`);
    create("DET-07", { id: IDS.is(i), taskType: "INTERACTIVE_SPEAKING", title: s.title.replace(/^Interactive Speaking set \d+ — /, ""), ...ins("INTERACTIVE_SPEAKING"), payload, difficulty: "CORE", timeLimitSeconds: 0, topicTag: "interview", active: true });
  });
  for (const l of ex.items) if (l.taskType === "INTERACTIVE_SPEAKING" && l.active) {
    if (!isOld.has(l.id)) throw new Error(`DET-07: live set ${l.id} is not used by any new set`);
    change("DET-07", l.id, "single-topic set retired (kept, inactive)", (to) => ({ ...to, active: false }));
  }

  // DET-08 · Read, Then Speak: bullet points under each of the 12 live prompts.
  for (const [id, bullets] of Object.entries(content.readThenSpeakBullets)) {
    change("DET-08", id, "bullet points added", (to) => ({ ...to, payload: { ...(to.payload as object), bullets } }));
  }

  // DET-09 · Interactive Reading: 15 new passages (official six-question order); the 18 live sets become inactive.
  content.interactiveReading.new.forEach((n, i) =>
    create("DET-09", { id: IDS.ir(i), taskType: "INTERACTIVE_READING", title: n.title, ...ins("INTERACTIVE_READING", n.title), payload: buildIRPayload(n), difficulty: bandDifficulty(n.band), timeLimitSeconds: (n.words >= 150 ? 8 : 7) * 60, topicTag: n.genre, active: true }),
  );
  for (const id of content.interactiveReading.replaces) change("DET-09", id, "old set retired (kept, inactive)", (to) => ({ ...to, active: false }));

  // DET-16 (and DET-12) · every ACTIVE item's own instruction and guidance text, rewritten from the guide in AlmiDET's words.
  for (const l of ex.items) {
    if (!l.active) continue;
    const want = ins(l.taskType);
    const u = updates.get(l.id);
    if (u && !u.to.active) continue; // retiring anyway
    const cur = u ? u.to : fieldsOf(l);
    if (cur.prompt === want.prompt && cur.guidanceNote === want.guidanceNote) continue;
    change(l.taskType === "READ_ALOUD" || l.taskType === "LISTEN_THEN_SPEAK" ? "DET-12" : "DET-16", l.id, "instruction text from the 2026 guide, in AlmiDET's words", (to) => ({ ...to, ...want }));
  }

  // Every Interactive Listening / Speaking / Reading payload the write would put in the bank must have the official shape; a broken one
  // stops the build with its Gap ID and title (rather than failing later somewhere less clear).
  const SHAPE: Record<string, [Gap, { safeParse: (v: unknown) => { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } } }]> = {
    INTERACTIVE_LISTENING: ["DET-06", interactiveListeningPayloadSchema],
    INTERACTIVE_SPEAKING: ["DET-07", interactiveSpeakingV2Schema],
    INTERACTIVE_READING: ["DET-09", irV2PayloadSchema],
  };
  for (const r of [...[...updates.values()].map((u) => ({ taskType: u.taskType, title: u.title, active: u.to.active, payload: u.to.payload })), ...creates.map((c) => c.row)]) {
    const s = SHAPE[r.taskType];
    if (!s || !r.active) continue;
    const p = s[1].safeParse(r.payload);
    if (!p.success) throw new Error(`${s[0]}: "${r.title}" does not have the official shape (${p.error!.issues.slice(0, 2).map((i) => `${i.path.join(".")} ${i.message}`).join("; ")})`);
  }

  // Every new row's text must equal the type's instruction (a new row born with the old text would be a DET-16 regression).
  for (const c of creates) {
    const want = ins(c.row.taskType, c.row.title);
    if (c.row.prompt !== want.prompt || c.row.guidanceNote !== want.guidanceNote) throw new Error(`new row ${c.row.id} has the wrong instruction text`);
  }

  // DET-11 · audio: every clip of every item that is ACTIVE after the write, plus the old single-topic speaking sets' clips (they leave
  // the paid voice too), in free Edge voices. One row per (item, seg); the URL is the committed file.
  const after = new Map<string, Row>();
  for (const l of ex.items) after.set(l.id, { ...l, ...(updates.get(l.id)?.to ?? {}) });
  for (const c of creates) after.set(c.row.id, c.row);
  const liveAudio = new Map(ex.audio.map((a) => [`${a.itemId}|${a.seg}`, a]));
  const audio: AudioRow[] = [];
  for (const r of after.values()) {
    const hadAudio = ex.audio.some((a) => a.itemId === r.id);
    if (!r.active && !hadAudio) continue;
    const units = audioUnitsForItem(r.taskType, r.payload);
    for (const u of units) {
      const role: VoiceRole = (u.role ?? "other") === "taker" ? "taker" : "other";
      const voice = voiceFor(r, role);
      const file = `${r.taskType.toLowerCase()}/${r.id}/${u.seg}.mp3`;
      audio.push({ itemId: r.id, seg: u.seg, label: u.label, text: u.text, role, voice, file, audioUrl: `${AUDIO_ROOT_URL}/${file}`, chars: u.text.length, from: liveAudio.get(`${r.id}|${u.seg}`) ?? null });
    }
  }
  audio.sort((a, b) => a.itemId.localeCompare(b.itemId) || a.seg - b.seg);
  // a live clip the target no longer names would be left in the paid voice: refuse
  for (const a of ex.audio) if (!audio.some((x) => x.itemId === a.itemId && x.seg === a.seg)) throw new Error(`DET-11: live clip ${a.itemId}/${a.seg} has no Edge replacement`);

  const count = (rows: Iterable<{ taskType: string; active: boolean }>) => {
    const out: Record<string, number> = {};
    for (const r of rows) if (r.active) out[r.taskType] = (out[r.taskType] ?? 0) + 1;
    return out;
  };
  return {
    updates: [...updates.values()].sort((a, b) => a.id.localeCompare(b.id)),
    creates,
    audio,
    activeBefore: count(ex.items),
    activeAfter: count(after.values()),
  };
}

export { EXTRA_PRACTICE_NOTE, WRITING_TRAIT_NAMES };
