// RR-465 · AlmiDET practice: no dead end when a timed writing item runs out under the AI floor. No database, no network, no AI.
//
// The live bug: Write About the Photo at 0:00 with fewer than 5 real words said "Time is up: submit what you wrote", locked the
// text, and kept Submit disabled (under the floor). The learner was stuck.
//
//   T1  the rule (src/lib/det/time-up.ts): zero + under the floor → "under-floor"; zero + 5 words → "submit"; in the mock → "mock"
//   T2  the panel says "Time is up: at least 5 words are needed for feedback" and offers "Try again" and "Next item"
//   T3  "Next item" starts the next practice item through the learner's picker (startSession ADAPTIVE) under mayStart, never in a mock
//   T4  the mock is unchanged: MockSection marks its children as in-mock, so the panel never shows there
//   T5  EVERY timed writing composer (found, not listed: a composer with its own clock AND a submit held by the AI floor) shows the
//       panel at zero under the floor, and never sends or stays locked with no way out
//
// Run:  npx tsx scripts/gates/rr465-det-timeup.mts          (GREEN on the fixed tree)
//       npx tsx scripts/gates/rr465-det-timeup.mts --red=all  (each injected fault must turn its own rule RED)

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const RED = process.argv.find((a) => a.startsWith("--red="))?.slice(6);

const SRC = new Map<string, string>();
const read = (p: string) => { const f = join(ROOT, p); if (existsSync(f)) SRC.set(p, readFileSync(f, "utf8").replace(/\r\n/g, "\n")); };
const DET = "src/components/det";
for (const n of existsSync(join(ROOT, DET)) ? readdirSync(join(ROOT, DET)) : []) if (/\.tsx?$/.test(n)) read(`${DET}/${n}`);
for (const p of ["src/lib/det/time-up.ts", "src/lib/det/next-item-action.ts", "src/lib/billing/may-start.ts"]) read(p);
const S = (p: string) => SRC.get(p) ?? "";
const strip = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");

type TimeUp = typeof import("../../src/lib/det/time-up");
let timeUp: TimeUp | null = null;
try { timeUp = await import("../../src/lib/det/time-up"); } catch { timeUp = null; }

const FAULTS: Record<string, { rule: string; apply: () => void }> = {
  "rule-submits-under-floor": { rule: "T1", apply: () => { if (timeUp) timeUp = { ...timeUp, timeUpOutcome: (i) => (i.secondsLeft > 0 ? "running" : i.inMock ? "mock" : "submit") }; } },
  "rule-ignores-mock": { rule: "T1", apply: () => { if (timeUp) { const f = timeUp.timeUpOutcome; timeUp = { ...timeUp, timeUpOutcome: (i) => f({ ...i, inMock: false }) }; } } },
  "panel-no-next": { rule: "T2", apply: () => SRC.set(`${DET}/TimeUpUnderFloor.tsx`, S(`${DET}/TimeUpUnderFloor.tsx`).replace("{NEXT_ITEM_LABEL} →", "")) },
  "panel-no-try-again": { rule: "T2", apply: () => SRC.set(`${DET}/TimeUpUnderFloor.tsx`, S(`${DET}/TimeUpUnderFloor.tsx`).replace("onClick={onTryAgain}", "")) },
  "next-not-picker": { rule: "T3", apply: () => SRC.set("src/lib/det/next-item-action.ts", S("src/lib/det/next-item-action.ts").replaceAll('startSession({ userId: user.id, mode: "ADAPTIVE"', 'Promise.resolve(attempt.sessionId) ?? ({ userId: user.id, mode: "ADAPTIVE"')) },
  "mock-not-marked": { rule: "T4", apply: () => SRC.set(`${DET}/MockSectionClock.tsx`, S(`${DET}/MockSectionClock.tsx`).replace("<InMockContext.Provider value={true}>{children}</InMockContext.Provider>", "{children}")) },
  "photo-dead-end": { rule: "T5", apply: () => SRC.set(`${DET}/WriteAboutPhotoComposer.tsx`, S(`${DET}/WriteAboutPhotoComposer.tsx`).replace('{outcome === "under-floor" && <TimeUpUnderFloor attemptId={attemptId} onTryAgain={tryAgain} />}', "")) },
  "sample-sends-under-floor": { rule: "T5", apply: () => SRC.set(`${DET}/WritingSampleComposer.tsx`, S(`${DET}/WritingSampleComposer.tsx`).replace('if (timeUpOutcome({ secondsLeft: 0, text: textRef.current, inMock: inMockRef.current }) === "under-floor") return;', "")) },
  "new-timed-writer": { rule: "T5", apply: () => SRC.set(`${DET}/NewTimedWriter.tsx`, 'import { belowAiFloor } from "@/lib/det/words";\nconst id = setInterval(() => {}, 1000);\nexport const X = () => <button disabled={belowAiFloor(t)} />;\n') },
};

type Result = { id: string; ok: boolean; name: string; why?: string };
function rules(): Result[] {
  const out: Result[] = [];
  const ok = (id: string, cond: boolean, name: string, why = "") => out.push({ id, ok: cond, name, why: cond ? "" : why });

  // T1 · the rule
  if (timeUp) {
    const f = timeUp.timeUpOutcome;
    const cases: [Parameters<typeof f>[0], string][] = [
      [{ secondsLeft: 0, text: "", inMock: false }, "under-floor"],
      [{ secondsLeft: 0, text: "a cat - on .", inMock: false }, "under-floor"],
      [{ secondsLeft: 0, text: "A man is reading outside", inMock: false }, "submit"],
      [{ secondsLeft: 0, text: "", inMock: true }, "mock"],
      [{ secondsLeft: 12, text: "", inMock: false }, "running"],
    ];
    const bad = cases.filter(([i, want]) => f(i) !== want);
    ok("T1", bad.length === 0, "T1 at zero: under 5 real words → honest panel, 5+ words → submit as before, in the mock → the mock decides",
      bad.map(([i, w]) => `${JSON.stringify(i)} → ${f(i)} (want ${w})`).join("; "));
  } else ok("T1", false, "T1 at zero under the floor the learner gets a way out", "no time-up rule (src/lib/det/time-up.ts) exists: at zero the composers lock or send, whatever was written");

  // T2 · the panel
  const panel = strip(S(`${DET}/TimeUpUnderFloor.tsx`));
  const lineOk = !!timeUp && timeUp.TIME_UP_FLOOR_LINE === "Time is up: at least 5 words are needed for feedback" && timeUp.TRY_AGAIN_LABEL === "Try again" && timeUp.NEXT_ITEM_LABEL === "Next item";
  ok("T2", lineOk && /\{TIME_UP_FLOOR_LINE\}/.test(panel) && /onClick=\{onTryAgain\}[\s\S]*?\{TRY_AGAIN_LABEL\}/.test(panel) && /<form action=\{nextItemAction\}>[\s\S]*?name="attemptId"[\s\S]*?\{NEXT_ITEM_LABEL\} →/.test(panel),
    "T2 the panel shows \"Time is up: at least 5 words are needed for feedback\" with \"Try again\" and \"Next item\"", "no panel with the honest line and both actions");

  // T3 · next item
  const na = strip(S("src/lib/det/next-item-action.ts"));
  ok("T3", /^"use server";/.test(S("src/lib/det/next-item-action.ts")) && /startSession\(\{ userId: user\.id, mode: "ADAPTIVE", taskType: def\.taskType \}\)/.test(na) && /mayStart\(def, user\)/.test(na)
    && /where: \{ id: attemptId, userId: user\.id \}/.test(na) && /mode === "MOCK"/.test(na) && /redirect\(`\/practice\/session\/\$\{id\}`\)/.test(na),
    "T3 \"Next item\" starts the next item through the learner's picker (startSession ADAPTIVE), under mayStart, own attempts only, never in a mock", "no next-item action through the picker");

  // T4 · the mock is unchanged
  const msc = S(`${DET}/MockSectionClock.tsx`);
  ok("T4", /<InMockContext\.Provider value=\{true\}>\{children\}<\/InMockContext\.Provider>/.test(msc) && /export const InMockContext = createContext\(false\)/.test(panel),
    "T4 inside the mock the panel never shows (MockSection marks the section; its own clock ends it)", "MockSection does not mark its composers as in-mock");

  // T5 · every timed writing composer
  const composers = [...SRC.keys()].filter((p) => p.startsWith(`${DET}/`) && p.endsWith(".tsx") && !/TimeUpUnderFloor|MockSectionClock/.test(p));
  const timedWriters = composers.filter((p) => { const t = strip(S(p)); return /setInterval\(|useCountdown\(/.test(t) && /belowAiFloor\(/.test(t); });
  const deadEnds = timedWriters.filter((p) => {
    const t = strip(S(p));
    const panelShown = /\{outcome === "under-floor" && [\s\S]{0,120}?<TimeUpUnderFloor attemptId=\{attemptId\} onTryAgain=\{tryAgain\} \/>/.test(t);
    const ruled = /timeUpOutcome\(\{ secondsLeft: left, text/.test(t) && /useInMock\(\)/.test(t);
    // a composer that sends on its own at zero must check the rule first (nothing sent under the floor in practice)
    // (RR-476: the clock is the shared useCountdown; it sends from onZero)
    const autoSends = /onZero: \(\) => \{[\s\S]{0,500}?(finish|submit|onSubmit)\(/.test(t);
    const guarded = !autoSends || /=== "under-floor"\) return;/.test(t);
    // RR-476: "Try again" restarts the clock here AND on the server, or a reload would call the item over
    const restart = /const tryAgain = \(\) => \{[\s\S]*?restart\(\);[\s\S]{0,80}?restartOnServer\(attemptId, "clock"\)/.test(t);
    return !(panelShown && ruled && guarded && restart);
  });
  const want = ["WriteAboutPhotoComposer", "WritingSampleComposer", "InteractiveWritingComposer", "InteractiveListeningComposer"];
  const missing = want.filter((n) => !timedWriters.includes(`${DET}/${n}.tsx`));
  ok("T5", deadEnds.length === 0 && missing.length === 0,
    `T5 every timed writing composer (${timedWriters.length} found: ${timedWriters.map((p) => p.slice(DET.length + 1, -4)).join(", ")}) offers the way out at zero under the floor`,
    [...deadEnds.map((p) => `${p.slice(DET.length + 1)}: at 0:00 under 5 words it locks or sends with no "Try again" / "Next item"`), ...missing.map((n) => `${n} no longer found as a timed writer`)].join("; "));
  return out;
}

function report(res: Result[]): number {
  console.log("\n── RR-465 gate · DET practice time-up under the AI floor");
  for (const r of res) console.log(`  [${r.ok ? "PASS" : "FAIL"}] ${r.name}${r.ok ? "" : `\n         ${r.why}`}`);
  const fails = res.filter((r) => !r.ok).length;
  console.log(fails ? `  RR-465 GATE RED: ${fails} rule(s) failed` : `  RR-465 GATE GREEN: ${res.length}/${res.length} rules pass`);
  return fails;
}

if (RED) {
  const names = RED === "all" ? Object.keys(FAULTS) : RED.split(",");
  const pristine = new Map(SRC);
  const pure = timeUp;
  let wrong = 0;
  for (const n of names) {
    const f = FAULTS[n];
    if (!f) { console.log(`unknown fault ${n}`); wrong++; continue; }
    SRC.clear(); for (const [k, v] of pristine) SRC.set(k, v);
    timeUp = pure;
    f.apply();
    const own = rules().find((r) => r.id === f.rule);
    const red = !!own && !own.ok;
    if (!red) wrong++;
    console.log(`  fault ${n.padEnd(26)} → ${red ? "RED" : "still GREEN (gate is blind)"} by ${f.rule}${red ? `: ${own!.why}` : ""}`);
  }
  console.log(wrong ? `\nRR-465 --red: ${wrong} fault(s) NOT caught` : `\nRR-465 --red: all ${names.length} fault(s) caught, each by its own rule`);
  process.exit(wrong ? 1 : 0);
}

process.exit(report(rules()) ? 1 : 0);
