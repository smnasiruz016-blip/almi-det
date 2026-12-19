// RR-460 · the AlmiDET "complete" gate: every item fixed in RR-460, held in the build. No database, no network, no AI, no secrets.
//
//   H  header: signed in → Account, never "Log in" or the free button (the AlmiGoethe RR-452 pattern)
//   C  claims: no "full-length" mock, no "every writing and speaking task" AI claim, no "recorded" audio claim
//   O  offer: the free part is on the home and pricing pages and matches the code's rule (free-part.ts vs mayStart / the routes)
//   M  mock countdown: every mock section has minutes; the runner has a visible countdown; a section that expired while the learner
//      was away is never submitted without their explicit choice; an unfinished mock offers "Resume mock" / "Start a new mock"
//   W  word rule: a word must contain a letter or a digit, in every counter (composers, result, raters)
//   F  AI floor: AI writing feedback needs the real-words floor on the server (handlers + route) and on screen; model answers only
//      after an answer that was rated
//   P  picker: per-learner order, no repeats until every item of the type was served
//   A  audio: no runtime text-to-speech anywhere in src
//   S  attempts: the submit routes and the mock close write the attempt as SCORED
//
// Run:  npx tsx scripts/gates/rr460.mts                  (GREEN on the fixed tree)
//       npx tsx scripts/gates/rr460.mts --ref=origin/main  (the same rules on the code before RR-460: must be RED)
//       npx tsx scripts/gates/rr460.mts --red=all          (each injected fault must turn its own rule RED)
//       npx tsx scripts/gates/rr460.mts --red=<fault>

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const ROOT = process.cwd();
const arg = (k: string) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3);
const REF = arg("ref");
const RED = arg("red");

// ---------------------------------------------------------------- sources ---
function listFiles(dir: string): string[] {
  if (REF) {
    try {
      return execFileSync("git", ["ls-tree", "-r", "--name-only", REF, "--", dir], { cwd: ROOT, encoding: "utf8", windowsHide: true })
        .split("\n")
        .filter((p) => /\.(tsx?|mts|mjs)$/.test(p));
    } catch {
      return [];
    }
  }
  const walk = (d: string): string[] =>
    !existsSync(d) ? [] : readdirSync(d).flatMap((n) => { const f = join(d, n); return statSync(f).isDirectory() ? walk(f) : /\.(tsx?|mts|mjs)$/.test(n) ? [f] : []; });
  return walk(join(ROOT, dir)).map((f) => relative(ROOT, f).split(sep).join("/"));
}
function readSrc(p: string): string | null {
  if (REF) {
    try {
      return execFileSync("git", ["show", `${REF}:${p}`], { cwd: ROOT, encoding: "utf8", windowsHide: true, stdio: ["ignore", "pipe", "ignore"] });
    } catch {
      return null;
    }
  }
  return existsSync(join(ROOT, p)) ? readFileSync(join(ROOT, p), "utf8").replace(/\r\n/g, "\n") : null;
}
const SRC = new Map<string, string>();
for (const p of listFiles("src")) { const t = readSrc(p); if (t !== null) SRC.set(p, t); }
const S = (p: string) => SRC.get(p) ?? "";
const has = (p: string) => SRC.has(p);
const strip = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");

// ---------------------------------------------------------------- pure modules (the working tree only) ---
type Words = typeof import("../../src/lib/det/words");
type Picker = typeof import("../../src/lib/det/picker");
type Clock = typeof import("../../src/lib/det/mock-clock");
type Close = typeof import("../../src/lib/det/mock-close");
let words: Words | null = null, picker: Picker | null = null, clock: Clock | null = null;
let tooLate: Close["mockSubmitTooLate"] | null = null;
let freePart: { ALWAYS_FREE_TASKS: string[]; FREE_PART_LINE: string } | null = null;
let registry: typeof import("../../src/lib/det/registry") | null = null;
if (!REF) {
  words = await import("../../src/lib/det/words");
  picker = await import("../../src/lib/det/picker");
  clock = await import("../../src/lib/det/mock-clock");
  registry = await import("../../src/lib/det/registry");
  freePart = await import("../../src/lib/billing/free-part");
  // mock-close imports the Prisma client; only its pure rule is copied here (checked against the source below).
  tooLate = (state, now) => now > state.deadline + 10_000;
}

// ---------------------------------------------------------------- faults ---
const FAULTS: Record<string, { rule: string; apply: () => void }> = {
  "header-static": { rule: "H1", apply: () => SRC.set("src/components/GlobalHeader.tsx", S("src/components/GlobalHeader.tsx").replace("<HeaderAuthNav />", '<a href="/login">Log in</a>')) },
  "signed-in-login": { rule: "H2", apply: () => SRC.set("src/components/header-nav.ts", S("src/components/header-nav.ts").replace('{ label: "Account", href: "/account" }', '{ label: "Log in", href: "/login" }')) },
  "mobile-static": { rule: "H3", apply: () => SRC.set("src/components/HeaderMobileMenu.tsx", S("src/components/HeaderMobileMenu.tsx").replace("navFor(signedIn)", "navFor(false)")) },
  "claim-full-length": { rule: "C1", apply: () => SRC.set("src/app/pricing/page.tsx", S("src/app/pricing/page.tsx").replace("A full mock with the official number", "Full-length practice with the official number")) },
  "claim-every-ai": { rule: "C2", apply: () => SRC.set("src/app/pricing/page.tsx", S("src/app/pricing/page.tsx").replace("Honest AI feedback on writing and speaking, against", "Honest AI feedback on every writing and speaking task, against")) },
  "claim-recorded": { rule: "C3", apply: () => SRC.set("src/app/page.tsx", S("src/app/page.tsx").replace("made once in advance with computer voices", "recorded once in advance")) },
  "free-part-missing": { rule: "O1", apply: () => SRC.set("src/app/pricing/page.tsx", S("src/app/pricing/page.tsx").replace("{FREE_PART_LINE}", "")) },
  "free-part-wrong": { rule: "O2", apply: () => { if (freePart) freePart = { ...freePart, ALWAYS_FREE_TASKS: freePart.ALWAYS_FREE_TASKS.slice(1) }; } },
  "mock-no-minutes": { rule: "M1", apply: () => { if (clock) clock = { ...clock, MOCK_SECTION_SECONDS: { ...clock.MOCK_SECTION_SECONDS, WRITING_SAMPLE: 0 } }; } },
  "mock-no-countdown": { rule: "M2", apply: () => SRC.set("src/components/det/MockSectionClock.tsx", S("src/components/det/MockSectionClock.tsx").replace('role="timer"', 'role="note"')) },
  "away-silent": { rule: "M3", apply: () => { if (clock) clock = { ...clock, mockCloseAllowed: () => true }; } },
  "route-no-away-check": { rule: "M4", apply: () => SRC.set("src/app/api/det/submit/route.ts", S("src/app/api/det/submit/route.ts").replace("await mockSubmitRefusal(attempt)", "null")) },
  "no-resume": { rule: "M5", apply: () => SRC.set("src/app/(app)/practice/mock/page.tsx", S("src/app/(app)/practice/mock/page.tsx").replaceAll("Resume mock", "Continue")) },
  "word-dash": { rule: "W1", apply: () => { if (words) words = { ...words, countWords: (t) => { const s = String(t ?? "").trim(); return s ? s.split(/\s+/).length : 0; } }; } },
  "counter-split": { rule: "W2", apply: () => SRC.set("src/components/det/WritingSampleComposer.tsx", S("src/components/det/WritingSampleComposer.tsx").replace("const words = countWords(text);", "const words = text.trim() ? text.trim().split(/\\s+/).length : 0;")) },
  "floor-missing": { rule: "F1", apply: () => SRC.set("src/lib/det/registry.ts", S("src/lib/det/registry.ts").replace("if (belowAiFloor(r.text)) return tooShortRun(r.text, 12); // RR-460: no AI under the real-words floor\n      const s = await evaluateWriting", "const s = await evaluateWriting")) },
  "route-floor-missing": { rule: "F2", apply: () => SRC.set("src/app/api/det/submit/route.ts", S("src/app/api/det/submit/route.ts").replace("&& !(underFloor && def.skill === \"WRITING\")", "")) },
  "model-answers-early": { rule: "F3", apply: () => SRC.set("src/components/det/DetResult.tsx", S("src/components/det/DetResult.tsx").replace("{!hadNoRating(attempt.feedback) && <ModelAnswers", "{<ModelAnswers")) },
  "screen-floor-missing": { rule: "F4", apply: () => SRC.set("src/components/det/WriteAboutPhotoComposer.tsx", S("src/components/det/WriteAboutPhotoComposer.tsx").replace("const ready = !belowAiFloor(text);", "const ready = wordCount >= 1;")) },
  "picker-random": { rule: "P1", apply: () => { if (picker) picker = { ...picker, pickForLearner: ({ candidates }) => candidates.length ? candidates[Math.floor(Math.random() * candidates.length)].id : null }; } },
  "session-random": { rule: "P2", apply: () => SRC.set("src/lib/det/session.ts", S("src/lib/det/session.ts").replace("return pickForLearner({", "return Math.random() < 2 ? null : pickForLearner({")) },
  "runtime-tts": { rule: "A1", apply: () => SRC.set("src/components/det/ListenAndTypeComposer.tsx", S("src/components/det/ListenAndTypeComposer.tsx") + "\nexport const speak = (t: string) => window.speechSynthesis.speak(new SpeechSynthesisUtterance(t));\n") },
  "attempt-not-saved": { rule: "S1", apply: () => SRC.set("src/app/api/det/submit/route.ts", S("src/app/api/det/submit/route.ts").replace('      status: "SCORED",\n      response: (scoredResponse', '      response: (scoredResponse')) },
};

// ---------------------------------------------------------------- rules ---
type Result = { id: string; ok: boolean; name: string; why?: string };
function rules(): Result[] {
  const out: Result[] = [];
  const ok = (id: string, cond: boolean, name: string, why = "") => out.push({ id, ok: cond, name, why: cond ? "" : why });
  const learner = [...SRC.keys()].filter((p) => /^src\/(app|components)\//.test(p) && !/^src\/app\/(api|admin)\//.test(p));
  const learnerText = (re: RegExp) => learner.filter((p) => re.test(strip(S(p))));

  // H · header
  const gh = strip(S("src/components/GlobalHeader.tsx"));
  ok("H1", /<HeaderAuthNav \/>/.test(gh) && !/Log in|Start practicing free/.test(gh) && /useSignedIn\(\)/.test(S("src/components/HeaderAuthNav.tsx")) && /navFor\(signedIn\)/.test(S("src/components/HeaderAuthNav.tsx")),
    "H1 the desktop header links follow the sign-in state (HeaderAuthNav + useSignedIn), none hard-coded", "GlobalHeader still renders fixed Log in / free-button links");
  const nav = S("src/components/header-nav.ts");
  const signedIn = (/SIGNED_IN_NAV = \[([\s\S]*?)\] as const/.exec(nav) ?? [])[1] ?? "";
  ok("H2", /"Account", href: "\/account"/.test(signedIn) && !/Log in|signup/.test(signedIn) && /session-state/.test(S("src/components/useSignedIn.ts")),
    "H2 signed in: Practice · Mock test · Account (no Log in, no free button), from /api/auth/session-state", "SIGNED_IN_NAV missing Account or has Log in");
  const mm = strip(S("src/components/HeaderMobileMenu.tsx"));
  ok("H3", /navFor\(signedIn\)/.test(mm) && /useSignedIn\(\)/.test(mm) && /signedIn !== false \? null/.test(mm) && /signedIn !== false \? null/.test(S("src/components/HeaderAuthNav.tsx")) && /useState<boolean \| null>\(null\)/.test(S("src/components/useSignedIn.ts")),
    "H3 the mobile menu shows the same links by sign-in state and hides the free button when signed in; until the state is known neither \"Log in\" nor the button is shown", "HeaderMobileMenu is static, or the state starts as signed out");

  // C · claims
  const full = learnerText(/full[- ]length/i);
  ok("C1", full.length === 0, "C1 no learner-visible page calls a mock \"full-length\" (the real test decides its own length)", full.join(", "));
  const every = learnerText(/AI feedback on every (writing|task)|every writing and speaking task/i);
  ok("C2", every.length === 0, "C2 no \"AI feedback on every writing and speaking task\" (Read Aloud is not AI-rated)", every.join(", "));
  const rec = learnerText(/recorded once in advance|recorded voices|human voices|native speakers? record/i);
  ok("C3", rec.length === 0, "C3 no \"recorded\" audio claim: the clips are computer voices rendered once (Edge TTS)", rec.join(", "));

  // O · offer free part
  const home = S("src/app/page.tsx"), pricing = S("src/app/pricing/page.tsx");
  ok("O1", /FREE_PART_LINE/.test(strip(home)) && /\{FREE_PART_LINE\}/.test(strip(pricing)) && /Try free for 48 hours, no card\. Then \$12\/month\. Cancel anytime\./.test(home),
    "O1 home and pricing show the offer line and the free part (free-part.ts)", "a page lacks FREE_PART_LINE or the offer line");
  if (registry && freePart) {
    const T = registry.DET_TASKS;
    const page = S("src/app/(app)/practice/[task]/page.tsx");
    // RR-465: mayStart moved to src/lib/billing/may-start.ts (shared with "Next item"); the page must still use it.
    const mayStartRule = /if \(def\.scoringMode !== "AI"\) return true;/.test(page)
      || (/if \(def\.scoringMode !== "AI"\) return true;/.test(S("src/lib/billing/may-start.ts")) && /import \{ mayStart \} from "@\/lib\/billing\/may-start"/.test(page) && /mayStart\(def, user\)/.test(page));
    const expected = registry.TASK_ORDER.filter((t) => T[t].live && ((T[t].scoringMode !== "AI" && T[t].skill !== "SPEAKING") || t === "INTERACTIVE_LISTENING")).map((t) => T[t].label);
    const same = mayStartRule && /if \(isAlwaysFree\(def\.taskType\)\) return true;/.test(S("src/lib/billing/may-start.ts")) && expected.length === freePart.ALWAYS_FREE_TASKS.length && expected.every((l, i) => freePart!.ALWAYS_FREE_TASKS[i] === l && freePart!.FREE_PART_LINE.includes(l));
    ok("O2", same && /1 Writing and 1 Speaking/.test(freePart.FREE_PART_LINE) && /mock test are part of Pro/.test(freePart.FREE_PART_LINE),
      `O2 the free part matches the code (objective tasks always open: ${expected.join(", ")}; 1 Writing + 1 Speaking AI in 48 h; the mocks and the rating of the Interactive Listening summary are Pro)`, `free part says [${freePart.ALWAYS_FREE_TASKS.join(", ")}]`);
  } else ok("O2", false, "O2 the free part matches the code", "src/lib/billing/free-part.ts does not exist");

  // M · mock countdown
  if (clock && registry) {
    const T = registry.DET_TASKS;
    const mockOrder = registry.TASK_ORDER.filter((t) => T[t].live && !T[t].extraPractice);
    const noMin = mockOrder.filter((t) => !(clock!.MOCK_SECTION_SECONDS[t] > 0));
    ok("M1", noMin.length === 0 && /TASK_ORDER\.filter\(\s*\(t\) => DET_TASKS\[t\]\.live && !DET_TASKS\[t\]\.extraPractice/.test(S("src/lib/det/mock-plan.ts")),
      `M1 every mock section has minutes (${mockOrder.length} task types)`, `no minutes: ${noMin.join(", ")}`);
    const t0 = new Date(1_000_000_000_000);
    const st = clock.mockSectionState(t0, "WRITING_SAMPLE", t0.getTime() + 10_000);
    const late = clock.mockSectionState(t0, "WRITING_SAMPLE", st.deadline + 5 * 60_000);
    const awayOk = !clock.mockCloseAllowed("submit", st, t0.getTime() + 10_000) && !clock.mockCloseAllowed("restart", st, t0.getTime() + 10_000)
      && !clock.mockCloseAllowed("timeup", late, st.deadline + 5 * 60_000) && clock.mockCloseAllowed("submit", late, st.deadline + 5 * 60_000)
      && clock.mockCloseAllowed("timeup", st, st.deadline + 1000) && !!tooLate && tooLate(late, st.deadline + 5 * 60_000) && !tooLate(st, st.deadline + 1000);
    const mc = S("src/lib/det/mock-close.ts");
    ok("M3", awayOk && /now > state\.deadline \+ MOCK_LATE_TOLERANCE_MS/.test(mc) && /MOCK_LATE_TOLERANCE_MS = 10_000/.test(mc),
      "M3 a section that expired while away closes only by the learner's choice (\"Submit what I had\" / \"Start this section again\"); a late time-up or post is refused",
      "the close rules let an expired-while-away section through without a choice");
  } else {
    ok("M1", false, "M1 every mock section has minutes", "src/lib/det/mock-clock.ts does not exist");
    ok("M3", false, "M3 an expired-while-away section needs the learner's explicit choice", "no server deadline / close rules");
  }
  const sp = S("src/app/(app)/practice/session/[sessionId]/page.tsx"), msc = S("src/components/det/MockSectionClock.tsx");
  ok("M2", /<MockSection /.test(sp) && /<MockAwayChoice /.test(sp) && /mockSectionState\(current\.startedAt/.test(sp) && /role="timer"/.test(msc) && /Time is up for this section/.test(msc)
    && /Time ran out for this section while you were away/.test(msc) && /Submit what I had/.test(msc) && /Start this section again/.test(msc) && /<fieldset disabled=\{locked\}/.test(msc),
    "M2 the mock runner shows a countdown to the server deadline, locks at zero (\"Time is up for this section\"), and shows the away choice", "no countdown / no lock / no away choice in the mock runner");
  const refusers = ["src/app/api/det/submit/route.ts", "src/app/api/det/staged/advance/route.ts", "src/app/api/det/speak/submit/route.ts"].filter((p) => !/await mockSubmitRefusal\(attempt\)/.test(strip(S(p))));
  ok("M4", refusers.length === 0, "M4 every answer route refuses a mock section that ran out while the learner was away", `no away check: ${refusers.join(", ")}`);
  const mp = strip(S("src/app/(app)/practice/mock/page.tsx"));
  ok("M5", /Resume mock/.test(mp) && /Start a new mock/.test(mp) && /status: "IN_PROGRESS"/.test(mp), "M5 an unfinished mock offers \"Resume mock\" and \"Start a new mock\"", "mock start page has no resume");

  // W · word rule
  if (words) {
    const cases: [string, number][] = [["I like it - a lot .", 5], ["- - - - -", 0], ["... —", 0], ["Room 101 is open", 4], ["Café, très bien!", 3], ["", 0]];
    const bad = cases.filter(([t, n]) => words!.countWords(t) !== n);
    ok("W1", bad.length === 0, "W1 a word must contain a letter or a digit (6 cases incl. a lone dash and a row of dots)", bad.map(([t, n]) => `"${t}" → ${words!.countWords(t)} (want ${n})`).join("; "));
  } else ok("W1", false, "W1 a word must contain a letter or a digit", "src/lib/det/words.ts does not exist");
  const counterFiles = [...SRC.keys()].filter((p) => /^src\/(components\/det|lib\/det\/tasks)\//.test(p));
  const splitters = counterFiles.filter((p) => /split\(\/\\s\+\/\)\.length/.test(strip(S(p))));
  const writers = ["WriteAboutPhotoComposer", "WritingSampleComposer", "InteractiveWritingComposer", "InteractiveListeningComposer"].map((n) => `src/components/det/${n}.tsx`);
  const noShared = writers.filter((p) => !/import \{[^}]*countWords[^}]*\} from "@\/lib\/det\/words"/.test(S(p)));
  ok("W2", splitters.length === 0 && noShared.length === 0, "W2 every counter (composers, result, raters) uses the shared rule, none splits on spaces", [...splitters, ...noShared.map((p) => `${p} (no shared countWords)`)].join(", "));

  // F · AI floor + model answers
  const regAll = S("src/lib/det/registry.ts");
  const reg = regAll.slice(Math.max(0, regAll.indexOf("export const DET_HANDLERS"))); // the handlers, not the task definitions
  const handler = (name: string) => (new RegExp(`\\n  ${name}: \\{([\\s\\S]*?)\\n  \\},`).exec(reg) ?? [])[1] ?? "";
  const floorless = ["INTERACTIVE_LISTENING", "WRITE_ABOUT_THE_PHOTO", "INTERACTIVE_WRITING", "WRITING_SAMPLE"].filter((n) => {
    const h = handler(n);
    const f = h.indexOf("belowAiFloor("), ai = h.search(/await evaluate/);
    return !/aiFloorText:/.test(h) || f < 0 || ai < 0 || f > ai;
  });
  ok("F1", floorless.length === 0, "F1 every AI writing handler checks the real-words floor before any AI call", `no floor before the AI: ${floorless.join(", ")}`);
  const route = strip(S("src/app/api/det/submit/route.ts"));
  ok("F2", /belowAiFloor\(floorText\)/.test(route) && /!\(underFloor && def\.skill === "WRITING"\)/.test(route) && route.indexOf("underFloor") < route.indexOf('aiGate(user, "WRITING"') && /aiModel: \{ not: null \}/.test(route),
    "F2 the submit route checks the floor on the server before the free-AI door (nothing reserved or counted under it)", "the route has no server-side floor before aiGate");
  const dr = S("src/components/det/DetResult.tsx");
  ok("F3", /\{!hadNoRating\(attempt\.feedback\) && <ModelAnswers/.test(dr) && (dr.match(/<ModelAnswers /g) ?? []).length === 1 && learner.filter((p) => /<ModelAnswers /.test(S(p))).length === 1,
    "F3 model answers appear only on a result, and only when the learner's own answer reached the floor and was rated", "ModelAnswers rendered without the rating check");
  const screen = writers.filter((p) => !/belowAiFloor\(/.test(strip(S(p))) || !/AI_FLOOR_HINT/.test(S(p)));
  ok("F4", screen.length === 0, "F4 every AI writing box shows the floor on screen and holds its Submit until it is reached", screen.join(", "));

  // P · picker
  if (picker) {
    const items = Array.from({ length: 9 }, (_, i) => ({ id: `item${i}`, difficulty: ["FOUNDATION", "CORE", "STRETCH"][i % 3] }));
    const serveRun = (userId: string) => {
      const served = new Map<string, number>();
      const seq: string[] = [];
      for (let k = 0; k < items.length * 2; k++) {
        const id = picker!.pickForLearner({ userId, candidates: items, served, difficulty: "CORE" })!;
        seq.push(id);
        served.set(id, (served.get(id) ?? 0) + 1);
      }
      return seq;
    };
    const a = serveRun("learner-a"), b = serveRun("learner-b");
    const firstRound = new Set(a.slice(0, items.length)).size === items.length && new Set(a.slice(items.length)).size === items.length;
    const sameAgain = serveRun("learner-a").join() === a.join();
    ok("P1", firstRound && sameAgain && a.join() !== b.join(),
      "P1 per-learner order: no repeats until all items are served, stable for a learner, different between learners", `round1=${new Set(a.slice(0, items.length)).size}/${items.length} stable=${sameAgain} differs=${a.join() !== b.join()}`);
  } else ok("P1", false, "P1 per-learner order with no repeats", "src/lib/det/picker.ts does not exist");
  const sess = strip(S("src/lib/det/session.ts"));
  ok("P2", /return pickForLearner\(\{/.test(sess) && !/Math\.random/.test(sess) && /detAttempt\.groupBy/.test(sess), "P2 the session picker uses the learner's sweep (serve counts), no Math.random", "session.ts still draws at random");

  // A · audio
  const tts = [...SRC.keys()].filter((p) => /speechSynthesis|SpeechSynthesisUtterance|audio\.speech\.create|tts-1/.test(strip(S(p))));
  ok("A1", tts.length === 0, "A1 no runtime text-to-speech in src (every clip is pre-rendered; gate audio-coverage checks the bank)", tts.join(", "));

  // S · attempts
  const saves = [
    /prisma\.detAttempt\.update\(\{\s*where: \{ id: attempt\.id \},\s*data: \{\s*status: "SCORED"/.test(S("src/app/api/det/submit/route.ts")),
    /status: "SCORED"/.test(S("src/app/api/det/speak/submit/route.ts")),
    /status: "SCORED"/.test(S("src/lib/det/mock-close.ts")),
    /prisma\.detAttempt\.create\(/.test(S("src/lib/det/session.ts")),
  ];
  ok("S1", saves.every(Boolean), "S1 attempts are written: created IN_PROGRESS per step, saved SCORED by both submit routes and the mock close", `writes found: ${saves.join(", ")}`);
  return out;
}

function report(label: string, res: Result[]): number {
  console.log(`\n── RR-460 gate · ${label}`);
  for (const r of res) console.log(`  [${r.ok ? "PASS" : "FAIL"}] ${r.name}${r.ok ? "" : `\n         ${r.why}`}`);
  const fails = res.filter((r) => !r.ok).length;
  console.log(fails ? `  RR-460 GATE RED: ${fails} rule(s) failed` : `  RR-460 GATE GREEN: ${res.length}/${res.length} rules pass`);
  return fails;
}

if (RED) {
  const names = RED === "all" ? Object.keys(FAULTS) : RED.split(",");
  const pristine = new Map(SRC);
  const pure = { words, picker, clock, freePart };
  let wrong = 0;
  for (const n of names) {
    const f = FAULTS[n];
    if (!f) { console.log(`unknown fault ${n}`); wrong++; continue; }
    SRC.clear(); for (const [k, v] of pristine) SRC.set(k, v);
    ({ words, picker, clock, freePart } = pure);
    f.apply();
    const res = rules();
    const own = res.find((r) => r.id === f.rule);
    const red = own && !own.ok;
    if (!red) wrong++;
    console.log(`  fault ${n.padEnd(22)} → ${red ? "RED" : "still GREEN (gate is blind)"} by ${f.rule}${own && !own.ok ? `: ${own.why}` : ""}`);
  }
  console.log(wrong ? `\nRR-460 --red: ${wrong} fault(s) NOT caught` : `\nRR-460 --red: all ${names.length} fault(s) caught, each by its own rule`);
  process.exit(wrong ? 1 : 0);
}

process.exit(report(REF ? `rules on ${REF} (before RR-460)` : "rules on the working tree", rules()) ? 1 : 0);
