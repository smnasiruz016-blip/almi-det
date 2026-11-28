// RR-419 · the score model and the dashboard, offline (no database, no network).
//   DET-14  four subscores L/S/R/W; overall = average rounded UP to the next 0 or 5, applied to each end of the ranges
//   DET-12  extra practice never in a full test; DET-09 the mock has 2 Interactive Reading passages (narrative, expository)
//   DET-18  the dashboard shows only real data; empty data → nothing invented
//   npx tsx scripts/rr419/score-model.test.mts
import assert from "node:assert/strict";

process.env.DATABASE_URL ??= "postgresql://test:test@localhost:5432/test";
process.env.DATABASE_URL_UNPOOLED ??= process.env.DATABASE_URL;

const { overallFromSubscores } = await import("../../src/lib/det/scale");
const { overallRange, subscoreEstimateFromSkill, combineSubscores } = await import("../../src/lib/det/subscores");
const { aggregateSession } = await import("../../src/lib/det/session-aggregate");
const { MOCK_ORDER, mockGenreFor } = await import("../../src/lib/det/session");
const { buildDashboard } = await import("../../src/lib/det/dashboard");
const { SUBSCORE_KEYS, SUBSCORE_LABEL } = await import("../../src/lib/det/types");
const { DET_TASKS } = await import("../../src/lib/det/registry");
const { OFFICIAL_FACTS } = await import("../../src/lib/det/official-facts");

let pass = 0, fail = 0;
const t = (name: string, f: () => void) => {
  try { f(); pass++; console.log(`  PASS  ${name}`); } catch (e) { fail++; console.log(`  FAIL  ${name}\n        ${(e as Error).message.split("\n").slice(0, 6).join("\n        ")}`); }
};

t("the four subscores are Listening, Speaking, Reading, Writing, in that order", () =>
  assert.deepEqual(SUBSCORE_KEYS.map((k) => SUBSCORE_LABEL[k]), ["Listening", "Speaking", "Reading", "Writing"]));
t("overall: an exact multiple of 5 stays (100,100,100,100 → 100)", () => assert.equal(overallFromSubscores([100, 100, 100, 100]), 100));
t("overall: between two scores rounds UP (95,85,100,90 → avg 92.5 → 95)", () => assert.equal(overallFromSubscores([95, 85, 100, 90]), 95));
t("overall: 100,100,100,105 → avg 101.25 → 105 (up, never to the nearest)", () => assert.equal(overallFromSubscores([100, 100, 100, 105]), 105));
t("overall: 100,100,100,101 → 105 (any part of a step rounds up)", () => assert.equal(overallFromSubscores([100, 100, 100, 101]), 105));
t("overall: boundaries 10 and 160 hold", () => { assert.equal(overallFromSubscores([10, 10, 10, 10]), 10); assert.equal(overallFromSubscores([160, 160, 160, 160]), 160); });
t("overall: malformed input (3 subscores) is refused, not guessed", () => assert.throws(() => overallFromSubscores([100, 100, 100])));
t("overall range: null until all four subscores have evidence", () => {
  assert.equal(overallRange(subscoreEstimateFromSkill("READING", [60, 95])), null);
  assert.equal(overallRange(combineSubscores({ READING: [60, 95], WRITING: [80, 115], LISTENING: [40, 75] })), null);
});
t("overall range: the rule applied to each end (L 95–115, S 85–105, R 100–120, W 90–110 → 95–115)", () =>
  assert.deepEqual(overallRange(combineSubscores({ LISTENING: [95, 115], SPEAKING: [85, 105], READING: [100, 120], WRITING: [90, 110] })), [95, 115]));
t("a task informs exactly one subscore: its own skill", () => {
  const e = subscoreEstimateFromSkill("LISTENING", [80, 115]);
  assert.deepEqual(e, { listening: [80, 115], speaking: null, reading: null, writing: null });
});
t("aggregate: derived from task type + points (a legacy subscoreEstimate JSON is never read)", () => {
  const a = aggregateSession([
    { taskType: "READ_AND_SELECT", status: "SCORED", pointsEarned: 15, pointsMax: 15 },
    { taskType: "LISTEN_AND_TYPE", status: "SCORED", pointsEarned: 0, pointsMax: 8 },
    { taskType: "WRITING_SAMPLE", status: "IN_PROGRESS", pointsEarned: 12, pointsMax: 12 },
    { taskType: "READ_AND_COMPLETE", status: "SCORED", pointsEarned: 0, pointsMax: 0 },
  ]);
  assert.deepEqual(a.estimate, { listening: [10, 55], speaking: null, reading: [120, 160], writing: null });
  assert.equal(a.overall, null);
  assert.deepEqual(a.counts, { listening: 1, speaking: 0, reading: 1, writing: 0 });
});
t("DET-12: Read Aloud and Listen, Then Speak are extra practice and never in the full test", () => {
  assert.equal(DET_TASKS.READ_ALOUD.extraPractice, true);
  assert.equal(DET_TASKS.LISTEN_THEN_SPEAK.extraPractice, true);
  assert.ok(!MOCK_ORDER.includes("READ_ALOUD") && !MOCK_ORDER.includes("LISTEN_THEN_SPEAK"));
  assert.equal(MOCK_ORDER.filter((x) => DET_TASKS[x].extraPractice).length, 0);
});
t("DET-09: the full test has 2 Interactive Reading steps, the 1st narrative and the 2nd expository", () => {
  const ir = MOCK_ORDER.map((x, i) => [x, i] as const).filter(([x]) => x === "INTERACTIVE_READING").map(([, i]) => i);
  assert.equal(ir.length, 2);
  assert.equal(mockGenreFor(MOCK_ORDER, ir[0]), "narrative");
  assert.equal(mockGenreFor(MOCK_ORDER, ir[1]), "expository");
  assert.equal(mockGenreFor(MOCK_ORDER, 0), MOCK_ORDER[0] === "INTERACTIVE_READING" ? "narrative" : undefined);
});
t("every official task type has official facts; extra practice has none", () => {
  for (const [k, d] of Object.entries(DET_TASKS)) {
    if (d.extraPractice) assert.equal(OFFICIAL_FACTS[k as keyof typeof OFFICIAL_FACTS], undefined, k);
    else assert.ok(OFFICIAL_FACTS[k as keyof typeof OFFICIAL_FACTS], `${k} has no official facts`);
  }
});
t("no task description has an unofficial word minimum", () => {
  for (const d of Object.values(DET_TASKS)) assert.ok(!/at least \d+ words|\d+\s*[–-]\s*\d+\+\s*words/i.test(d.blurb), d.label);
});
t("dashboard, no data: no range, no overall, nothing counted, next = Listening", () => {
  const d = buildDashboard([]);
  assert.deepEqual(d.estimate, { listening: null, speaking: null, reading: null, writing: null });
  assert.equal(d.overall, null);
  assert.equal(d.totalScored, 0);
  assert.equal(d.practicedSkills, 0);
  assert.equal(d.typesTried, 0);
  assert.equal(d.next.skill, "listening");
});
t("dashboard, with data: ranges only where practiced; the next step is the unpracticed skill, with a true reason", () => {
  const now = new Date("2026-11-28T12:00:00Z");
  const d = buildDashboard([
    { taskType: "READ_AND_SELECT", status: "SCORED", pointsEarned: 14, pointsMax: 15, submittedAt: new Date("2026-11-27T10:00:00Z") },
    { taskType: "LISTEN_AND_TYPE", status: "SCORED", pointsEarned: 6, pointsMax: 8, submittedAt: new Date("2026-11-10T10:00:00Z") },
    { taskType: "WRITE_ABOUT_THE_PHOTO", status: "SCORED", pointsEarned: 7, pointsMax: 12, submittedAt: new Date("2026-11-26T10:00:00Z") },
  ], now);
  assert.equal(d.estimate.speaking, null);
  assert.ok(d.estimate.reading && d.estimate.listening && d.estimate.writing);
  assert.equal(d.overall, null);
  assert.equal(d.practicedSkills, 3);
  assert.equal(d.scoredLast7Days, 2);
  assert.equal(d.next.skill, "speaking");
  assert.match(d.next.reason, /no scored Speaking practice yet/);
  assert.equal(DET_TASKS[d.next.taskType].skill, "SPEAKING");
  assert.ok(!DET_TASKS[d.next.taskType].extraPractice);
});
t("dashboard, all four: overall appears; the next step is the lowest range", () => {
  const at = new Date("2026-11-27T10:00:00Z");
  const d = buildDashboard([
    { taskType: "READ_AND_SELECT", status: "SCORED", pointsEarned: 15, pointsMax: 15, submittedAt: at },
    { taskType: "LISTEN_AND_TYPE", status: "SCORED", pointsEarned: 2, pointsMax: 8, submittedAt: at },
    { taskType: "WRITING_SAMPLE", status: "SCORED", pointsEarned: 10, pointsMax: 12, submittedAt: at },
    { taskType: "READ_THEN_SPEAK", status: "SCORED", pointsEarned: 9, pointsMax: 12, submittedAt: at },
  ]);
  assert.ok(d.overall);
  assert.equal(d.next.skill, "listening");
  assert.match(d.next.reason, /Listening is your lowest practice range right now \(10–55\)/);
});

console.log(`\n${pass} passed, ${fail} failed`);
process.exitCode = fail ? 1 : 0;
