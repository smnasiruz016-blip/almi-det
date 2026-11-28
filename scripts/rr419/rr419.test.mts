// RR-419 · unit tests for every new shape and scoring rule: known-right, known-wrong, boundary and malformed answers. No database, no
// network.   npx tsx scripts/rr419/rr419.test.mts
import assert from "node:assert/strict";
import { buildTarget } from "../../src/lib/rr419/build";
import { readContent, readExport, md5Problems } from "./inputs";
import { advanceRas, projectRasView, scoreRasRun, poolFromItems, readRasRun, RAS_MIN_WORDS, RAS_MAX_WORDS, type RasRun } from "../../src/lib/det/tasks/read-and-select-run";
import { mergeStoredAnswers } from "../../src/lib/det/staged";
import { scoreListenAndType, closeness } from "../../src/lib/det/tasks/listen-and-type";
import { matchIdea, scoreInteractiveListeningObjective, interactiveListeningPayloadSchema } from "../../src/lib/det/tasks/interactive-listening";
import { projectILView } from "../../src/lib/det/il-stages";
import { advanceIR, projectIRView, scoreIRv2, highlightCredit, irV2PayloadSchema } from "../../src/lib/det/tasks/interactive-reading-v2";
import { isPath, resolveISTurns, projectISView, advanceIS, interactiveSpeakingPayloadSchema, isTotalTurns, IS_HARDER_WORDS } from "../../src/lib/det/tasks/interactive-speaking";
import { scoreReadAndComplete } from "../../src/lib/det/tasks/read-and-complete";
import { criteriaRows } from "../../src/lib/det/criteria";
import { modelAnswersFor } from "../../src/lib/factory/model-answers";
import { toClientPayload } from "../../src/lib/det/client-payload";
import { racProblems, irProblems, secondHalfOk } from "../../src/lib/rr419/checks";
import { lookup4, ipv4Only, neonUrl, confirmed } from "./db-443";
import dns from "node:dns";

let pass = 0, fail = 0;
const t = (name: string, f: () => void | Promise<void>) =>
  Promise.resolve()
    .then(f)
    .then(() => { pass++; console.log(`  PASS  ${name}`); })
    .catch((e) => { fail++; console.log(`  FAIL  ${name}\n        ${String((e as Error).message).split("\n").slice(0, 6).join("\n        ")}`); });

const T = buildTarget(readContent(), readExport());
const created = (id: string) => T.creates.find((c) => c.row.id === id)!.row;
const updated = (id: string) => T.updates.find((u) => u.id === id)!.to;

await t("inputs: every pinned md5 matches", () => assert.deepEqual(md5Problems(), []));

// ---------------------------------------------------------------- DET-02 ----
const ex = readExport();
const rasItems = ex.items.filter((i) => i.taskType === "READ_AND_SELECT" && i.active).map((i) => ({ id: i.id, difficulty: i.difficulty, payload: T.updates.find((u) => u.id === i.id)?.to.payload ?? i.payload }));
const POOL = poolFromItems(rasItems);
function playRun(answer: (word: { text: string; real: boolean }) => "yes" | "no" | "none", stepMs = 1000) {
  let now = 1_000_000;
  let stored: unknown = {};
  const step = (s: unknown) => {
    const r = advanceRas(stored, s as never, { pool: POOL, now, seed: "test" });
    if (!r.ok) throw new Error(r.error);
    stored = mergeStoredAnswers(stored, r.patch, r.progress);
    return r;
  };
  step({ kind: "start" });
  for (let i = 0; i < 30; i++) {
    const run = readRasRun(stored)!;
    if (run.answers.length >= run.length) break;
    const cur = run.shown[run.answers.length];
    const w = POOL.find((p) => p.key === cur.key)!;
    now += stepMs;
    step({ kind: "word", index: run.answers.length, said: answer(w) });
  }
  return { stored, run: readRasRun(stored) as RasRun };
}
await t("DET-02 pool: the 144 live words, 'skeptical' (not 'sceptical'), 3 bands", () => {
  assert.equal(POOL.length, 144);
  assert.ok(POOL.some((w) => w.text === "skeptical") && !POOL.some((w) => w.text === "sceptical"));
  assert.deepEqual([...new Set(POOL.map((w) => w.band))].sort(), ["A", "B", "C"]);
});
await t("DET-02 known-right: all right → 15-18 words, climbs to band C, full points, no repeats", () => {
  const { run } = playRun((w) => (w.real ? "yes" : "no"));
  assert.ok(run.length >= RAS_MIN_WORDS && run.length <= RAS_MAX_WORDS);
  assert.equal(run.answers.length, run.length);
  assert.equal(new Set(run.shown.map((s) => s.key)).size, run.shown.length);
  assert.equal(run.shown[run.shown.length - 1].band, "C");
  const s = scoreRasRun(run);
  assert.ok(s.fraction > 0.9, String(s.fraction));
});
await t("DET-02 known-wrong: all wrong → drops to band A, near-zero score", () => {
  const { run } = playRun((w) => (w.real ? "no" : "yes"));
  assert.equal(run.shown[run.shown.length - 1].band, "A");
  assert.equal(scoreRasRun(run).pointsEarned, 0);
});
await t("DET-02 boundary: no answer = wrong; an answer after 5 s + grace counts as no answer", () => {
  const { run } = playRun(() => "none");
  assert.ok(run.answers.every((a) => !a.ok && a.said === "none"));
  const late = playRun((w) => (w.real ? "yes" : "no"), 7000).run;
  assert.ok(late.answers.every((a) => a.late && !a.ok));
});
await t("DET-02 malformed: answering a word not released, or twice, or before start is refused", () => {
  assert.equal(advanceRas({}, { kind: "word", index: 0, said: "yes" }, { pool: POOL, now: 1 }).ok, false);
  const { stored } = playRun((w) => (w.real ? "yes" : "no"));
  assert.equal(advanceRas(stored, { kind: "word", index: 3, said: "yes" }, { pool: POOL, now: 2 }).ok, false);
  assert.equal(advanceRas(stored, { kind: "start" }, { pool: POOL, now: 2 }).ok, false);
});
await t("DET-02 the view carries the current word only, never the key", () => {
  const r = advanceRas({}, { kind: "start" }, { pool: POOL, now: 5, seed: "x" });
  assert.ok(r.ok);
  const stored = mergeStoredAnswers({}, r.ok ? r.patch : {}, r.ok ? r.progress : { stage: "ready", turn: -1 });
  const v = toClientPayload("READ_AND_SELECT", rasItems[0].payload, { stored, now: 5 });
  assert.equal((v as { stage: string }).stage, "word");
  assert.ok(!JSON.stringify(v).includes('"real"'));
  assert.ok(!JSON.stringify(v).includes(":w"), "no pool key on the wire");
  assert.equal(Object.keys(projectRasView({})).sort().join(), "seconds,stage,total");
});

// ---------------------------------------------------------------- DET-03/04 --
await t("DET-03/04 scoring: exact spelling right; misspelling wrong; case/space ignored; empty wrong", () => {
  const p = { passage: [{ kind: "text" as const, text: "the top of the" }, { kind: "blank" as const, id: "b1", visiblePrefix: "moun", missingLetters: "tain" }] };
  assert.equal(scoreReadAndComplete(p, { filled: { b1: "tain" } }).pointsEarned, 1);
  assert.equal(scoreReadAndComplete(p, { filled: { b1: "tian" } }).pointsEarned, 0);
  assert.equal(scoreReadAndComplete(p, { filled: { b1: " TAIN " } }).pointsEarned, 1);
  assert.equal(scoreReadAndComplete(p, { filled: {} }).pointsEarned, 0);
});
await t("DET-03 rule: second half missing (⌈n/2⌉ show), checked on every target item", () => {
  assert.ok(secondHalfOk({ visiblePrefix: "moun", missingLetters: "tain" }));
  assert.ok(!secondHalfOk({ visiblePrefix: "mounta", missingLetters: "in" }));
  for (const c of T.creates.filter((c) => c.row.taskType === "FILL_IN_THE_BLANKS")) assert.deepEqual(racProblems(c.row.title, c.row.payload, "sentence"), []);
});
await t("DET-04 rule: first/last sentence without gaps, never adjacent (and the checker sees a gap in sentence 1)", () => {
  for (const c of T.creates.filter((c) => c.row.taskType === "READ_AND_COMPLETE")) assert.deepEqual(racProblems(c.row.title, c.row.payload, "passage"), []);
  const bad = { passage: [{ kind: "blank", id: "b0", visiblePrefix: "Ev", missingLetters: "ery" }, { kind: "text", text: "day is fine. It rains. We stay in." }] };
  assert.ok(racProblems("x", bad, "passage").some((p) => /first sentence/.test(p)));
});

// ---------------------------------------------------------------- DET-05 ----
await t("DET-05 closeness: exact = 100; spelling and punctuation cost; case and spaces do not; empty = 0", () => {
  const p = { sentence: "What time does the next bus leave?" };
  assert.equal(scoreListenAndType(p, { typed: "What time does the next bus leave?" }).pointsEarned, 100);
  assert.equal(scoreListenAndType(p, { typed: "what  time does the next bus leave?" }).pointsEarned, 100);
  const noPunct = scoreListenAndType(p, { typed: "What time does the next bus leave" }).pointsEarned;
  const typo = scoreListenAndType(p, { typed: "What time dose the next bus leave?" }).pointsEarned;
  assert.ok(noPunct < 100 && typo < 100 && typo < noPunct, `${noPunct} ${typo}`);
  assert.ok(closeness(p.sentence, "What time") < closeness(p.sentence, "What time does the next bus"));
  assert.equal(scoreListenAndType(p, { typed: "" }).pointsEarned, 0);
});

// ---------------------------------------------------------------- DET-06 ----
await t("DET-06 idea match: right idea (misspelled, article, a few extra words) passes; wrong idea, too much, empty fail", () => {
  const acc = ["surprise party", "surprise birthday party", "party"];
  for (const ok of ["surprise party", "a suprise party", "The surprise party.", "party", "big surprise party"]) assert.ok(matchIdea(ok, acc), ok);
  for (const bad of ["dinner", "", "a party with lots of food and many friends tonight", "picnic"]) assert.ok(!matchIdea(bad, acc), bad);
});
const IL_LIVE = "cmsvam5d00022qozgyouk4o05";
const ilPayload = interactiveListeningPayloadSchema.parse(updated(IL_LIVE).payload);
await t("DET-06 the 12 live items: 3 sentences each; the scenario clip keeps its old words", () => {
  for (const id of Object.keys(readContent().interactiveListening.liveListenAndComplete)) {
    const p = interactiveListeningPayloadSchema.parse(updated(id).payload);
    assert.ok("sentences" in p.complete && p.complete.sentences.length === 3, id);
  }
  assert.match((ilPayload.complete as { script: string }).script, /^Hey Sam, it's Leo\. I'm planning a surprise party/);
});
await t("DET-06 scoring: ideas count per sentence; no AI is needed for parts 1-2", () => {
  const r = scoreInteractiveListeningObjective(ilPayload, { filled: { s1: "surprise party", s2: "cake", s3: "lunch" }, chosen: {}, summary: "" });
  assert.equal(r.detail.blanks.filter((b) => b.correct).length, 2);
});
await t("DET-06 the view: scenario replayable in part 2; history only for answered turns; no key", () => {
  const stored = { progress: { stage: "B", turn: 2 }, filled: { s1: "x" }, chosen: { "0": 0, "1": 1 } };
  const v = projectILView(updated(IL_LIVE).payload, { stored, audio: { 0: "/a/0.mp3", 101: "/a/101.mp3", 102: "/a/102.mp3", 3: "/a/3.mp3" } });
  assert.equal(v.complete.audioUrl, "/a/0.mp3");
  assert.equal(v.history.length, 2);
  assert.equal(v.complete.sentences.length, 3);
  assert.ok(!JSON.stringify(v.complete).includes("accept"));
  // turn 3 (index 2) is current: its line is what the clip says and must NOT be on the wire; turns 1-2 are answered and may be
  const curLine = ilPayload.turns[2].line!;
  assert.ok(!JSON.stringify(v).includes(curLine), "the current turn's line leaked");
  assert.ok(JSON.stringify(v.history).includes(ilPayload.turns[1].line!));
});
await t("DET-06 seven new conversations: 4 student-student, 3 student-professor; two different voices each", () => {
  const n = T.creates.filter((c) => c.row.taskType === "INTERACTIVE_LISTENING");
  assert.equal(n.length, 7);
  assert.equal(n.filter((c) => (c.row.payload as { kind: string }).kind === "student-student").length, 4);
  for (const c of n) {
    const a = T.audio.filter((x) => x.itemId === c.row.id);
    assert.ok(new Set(a.map((x) => x.voice)).size === 2, c.row.title);
  }
});

// ---------------------------------------------------------------- DET-07 ----
const IS = created("rr419-is-01");
const isP = interactiveSpeakingPayloadSchema.parse(IS.payload);
await t("DET-07 set shape: 2 topics, 8 questions, 35 s", () => {
  assert.equal(isTotalTurns(isP), 8);
  assert.equal((IS.payload as { maxSeconds: number }).maxSeconds, 35);
});
await t("DET-07 adaptive: long first answers → harder q3-q4; short → easier; boundary at the threshold", () => {
  const long = Array(IS_HARDER_WORDS + 5).fill("word").join(" ");
  assert.equal(isPath([long, long]), "harder");
  assert.equal(isPath(["short answer", "no"]), "easier");
  const edge = Array(IS_HARDER_WORDS).fill("w").join(" ");
  assert.equal(isPath([edge, edge]), "harder");
  const turns = resolveISTurns(isP, { t0: long, t1: long, t2: "x", t3: "y", t4: "a", t5: "b" });
  assert.equal(turns[2].path, "harder");
  assert.equal(turns[6].path, "easier");
  assert.equal(turns.length, 8);
});
await t("DET-07 malformed: a turn out of order is refused; the view never carries question text", () => {
  assert.equal(advanceIS(isP, { stage: "turn", turn: 0 }, { kind: "turn", index: 2, transcript: "" }).ok, false);
  const v = projectISView(IS.payload, "note", { stored: {}, audio: {} });
  assert.deepEqual(v.topics, ["Hometown", "Technology"]);
  assert.ok(!JSON.stringify(v).includes("grew up"));
});
await t("DET-07 the 10 old single-topic items become inactive", () => {
  const old = ex.items.filter((i) => i.taskType === "INTERACTIVE_SPEAKING");
  assert.ok(old.every((o) => updated(o.id).active === false));
});

// ---------------------------------------------------------------- DET-08 ----
await t("DET-08 every one of the 12 prompts carries its bullet points, and the view shows them", () => {
  for (const id of Object.keys(readContent().readThenSpeakBullets)) {
    const v = toClientPayload("READ_THEN_SPEAK", updated(id).payload) as { bullets: string[]; prepSeconds: number };
    assert.equal(v.bullets.length, 3);
    assert.equal(v.prepSeconds, 20);
  }
});

// ---------------------------------------------------------------- DET-09 ----
const IR = created("rr419-ir-01");
const irP = irV2PayloadSchema.parse(IR.payload);
function playIR(now0 = 0) {
  let now = now0, stored: unknown = {};
  const step = (s: unknown) => {
    const r = advanceIR(IR.payload, stored, s as never, { now });
    if (!r.ok) throw new Error(r.error);
    stored = mergeStoredAnswers(stored, r.patch, r.progress);
  };
  return { step, view: () => projectIRView(IR.payload, stored, now), stored: () => stored, tick: (ms: number) => (now += ms) };
}
await t("DET-09 shape: 15 passages, 7 narrative + 8 expository, 3-10 blanks, highlight answers exactly once", () => {
  const ir = T.creates.filter((c) => c.row.taskType === "INTERACTIVE_READING");
  assert.equal(ir.length, 15);
  assert.equal(ir.filter((c) => (c.row.payload as { genre: string }).genre === "narrative").length, 7);
  for (const c of ir) assert.deepEqual(irProblems(c.row.title, c.row.payload), []);
});
await t("DET-09 order is enforced and the first view holds only the first half", () => {
  const g = playIR();
  g.step({ kind: "start" });
  const v1 = g.view() as { step: string; fullText?: string; secondHalf?: string };
  assert.equal(v1.step, "cts");
  assert.equal(v1.fullText, undefined);
  assert.equal(v1.secondHalf, undefined);
  assert.throws(() => g.step({ kind: "pick", which: "idea", chosen: "o1" }));
});
await t("DET-09 known-right: every answer right = full points; highlight exact = full credit", () => {
  const g = playIR();
  g.step({ kind: "start" });
  g.step({ kind: "cts", chosen: Object.fromEntries(irP.blanks.map((b) => [b.id, b.correctId])) });
  g.step({ kind: "ctp", chosen: irP.passageQuestion.correctId });
  for (const [i, h] of irP.highlights.entries()) g.step({ kind: "hl", index: i, start: h.start, end: h.end });
  g.step({ kind: "pick", which: "idea", chosen: irP.idea.correctId });
  g.step({ kind: "pick", which: "title", chosen: irP.titleQuestion.correctId });
  assert.equal((g.view() as { stage: string }).stage, "done");
  const s = scoreIRv2(IR.payload, g.stored());
  assert.equal(s.pointsEarned, s.pointsMax);
});
await t("DET-09 highlight: close = part credit; far too much = little; nothing = 0", () => {
  const h = irP.highlights[0];
  assert.equal(highlightCredit(irP.fullText, h, h), 1);
  const close = highlightCredit(irP.fullText, h, { start: h.start, end: h.end + 10 });
  assert.ok(close > 0.5 && close < 1, String(close));
  assert.ok(highlightCredit(irP.fullText, h, { start: 0, end: irP.fullText.length }) < 0.2);
  assert.equal(highlightCredit(irP.fullText, h, null), 0);
});
await t("DET-09 boundary: after 7/8 minutes the set closes and unanswered parts score 0", () => {
  const g = playIR();
  g.step({ kind: "start" });
  g.tick(irP.minutes * 60_000 + 10_000);
  g.step({ kind: "ctp", chosen: "o1" }); // too late: accepted as the end of the set
  assert.equal((g.view() as { stage: string }).stage, "done");
  assert.equal(scoreIRv2(IR.payload, g.stored()).pointsEarned, 0);
});
await t("DET-09 the 18 old sets become inactive (kept)", () => {
  for (const id of readContent().interactiveReading.replaces) assert.equal(updated(id).active, false);
});

// ---------------------------------------------------------------- DET-10 ----
await t("DET-10 criteria: official names for new feedback; old feedback keeps its own names; pronunciation not rated", () => {
  const nw = criteriaRows({ content: "strong", discourseCoherence: "adequate", fluency: "limited", grammar: "strong", lexis: "adequate" }, "SPEAKING");
  assert.deepEqual(nw.map((r) => r.label), ["Content", "Discourse coherence", "Fluency", "Grammar", "Lexis", "Pronunciation"]);
  assert.equal(nw[5].level, null);
  const old = criteriaRows({ taskRelevance: "strong", rangeAndAccuracy: "adequate", clarity: "strong" }, "WRITING");
  assert.deepEqual(old.map((r) => r.label), ["Task relevance", "Range and accuracy", "Clarity"]);
});

// ---------------------------------------------------------------- DET-01 ----
await t("DET-01 model answers attach to the LIVE item by id (and a same-title item elsewhere does not get them)", () => {
  const live = ex.items.find((i) => i.taskType === "WRITE_ABOUT_THE_PHOTO" && i.title === "The train platform")!;
  const m = modelAnswersFor(live.taskType, live.title, live.id);
  assert.ok(m && m.liveItemId === live.id && m.answers.length === 3);
  assert.equal(modelAnswersFor(live.taskType, live.title, "some-other-id"), null);
});

await t("DET-01 the imported answers equal beta-g's keyed copy (DET_live_model_answers.json) for all 84 live items", async () => {
  const { readInput } = await import("./inputs");
  const keyed = readInput<{ items: Record<string, { taskType: string; title: string; answers: { level: string; text?: string; part1?: string; part2?: string }[] }> }>("DET_live_model_answers.json").items;
  assert.equal(Object.keys(keyed).length, 84);
  const norm = (s: string) => s.replace(/\s+/g, " ").trim();
  for (const [id, k] of Object.entries(keyed)) {
    const m = modelAnswersFor(k.taskType, k.title, id);
    assert.ok(m && m.liveItemId === id, `${id} ${k.title}: not attached`);
    for (const a of k.answers) {
      const got: { parts: { text: string }[]; text: string } | undefined = m!.answers.find((x) => x.level === a.level);
      assert.ok(got, `${k.title} ${a.level} missing`);
      const want = a.text ?? [a.part1, a.part2].filter(Boolean).join(" ");
      const have: string = got!.parts.length > 1 ? got!.parts.map((x: { text: string }) => x.text).join(" ") : got!.text;
      assert.equal(norm(have), norm(want), `${k.title} ${a.level} differs`);
    }
  }
});

// ---------------------------------------------------------------- DET-13 ----
await t("DET-13 IPv4 only in this process: ipv4first, no family auto-select, lookups family 4", async () => {
  ipv4Only();
  assert.equal(dns.getDefaultResultOrder(), "ipv4first");
  const fam = await new Promise<number>((res, rej) => lookup4("localhost", {}, (err: unknown, _a: unknown, f: unknown) => (err ? rej(err) : res(f as number))));
  assert.equal(fam, 4);
  assert.throws(() => neonUrl("postgresql://u@db.example.com/x"));
  assert.equal(confirmed({ RR419_CONFIRM: "yes" } as unknown as NodeJS.ProcessEnv), false);
  assert.equal(confirmed({ RR419_CONFIRM: "YES" } as unknown as NodeJS.ProcessEnv), true);
});

console.log(`\n${pass} passed, ${fail} failed`);
process.exitCode = fail ? 1 : 0;
