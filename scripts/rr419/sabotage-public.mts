// RR-419 · sabotage proof for the public-honesty gate: each injection must turn it RED, and the restore must turn it GREEN.
//   1. "Literacy" put back on a public page (DET-14)
//   2. "unscored" put back on a public page (DET-15)
//   3. a review-star and student-count line on a public page (design addendum)
// The target file is read once, every injection is written over it, and the original bytes are written back in `finally`,
// whatever happens. The gate runs in a child process (hidden on Windows, never detached).
//   npx tsx scripts/rr419/sabotage-public.mts
import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const TARGET = join(process.cwd(), "src", "app", "page.tsx");
const original = readFileSync(TARGET);
const ANCHOR = "Original practice in the 2026 task shapes, with an honest range for each of the four subscores —";
if (!original.toString("utf8").includes(ANCHOR)) throw new Error("the anchor line is not on the home page; update the sabotage");

const gate = () => {
  const r = spawnSync(process.execPath, [join("scripts", "gates", "public-honesty.mjs")], { encoding: "utf8", windowsHide: true });
  return { code: r.status ?? 1, out: `${r.stdout}${r.stderr}` };
};

const CASES: { name: string; inject: string; expect: RegExp }[] = [
  { name: "Literacy on the home page", inject: "Your Literacy subscore", expect: /\[FAIL\] PH1/ },
  { name: "unscored on the home page", inject: "The Writing Sample is sent unscored.", expect: /\[FAIL\] PH2/ },
  { name: "review stars + student count on the home page", inject: "4.9 ★ from 2,000 students", expect: /\[FAIL\] PH4/ },
];

let bad = 0;
const base = gate();
console.log(`baseline: ${base.code === 0 ? "GREEN" : "RED"}`);
if (base.code !== 0) { console.log(base.out); process.exit(1); }
try {
  for (const c of CASES) {
    writeFileSync(TARGET, original.toString("utf8").replace(ANCHOR, `${c.inject} ${ANCHOR}`));
    const red = gate();
    const isRed = red.code !== 0 && c.expect.test(red.out);
    writeFileSync(TARGET, original);
    const green = gate();
    const isGreen = green.code === 0;
    console.log(`  ${isRed && isGreen ? "PASS" : "FAIL"}  ${c.name}: injected → ${isRed ? "RED" : "not red"}; restored → ${isGreen ? "GREEN" : "not green"}`);
    if (!(isRed && isGreen)) bad++;
  }
} finally {
  writeFileSync(TARGET, original);
}
const same = Buffer.compare(readFileSync(TARGET), original) === 0;
console.log(`home page restored byte for byte: ${same ? "yes" : "NO"}`);
console.log(`\n${CASES.length - bad} of ${CASES.length} sabotages turned RED and then GREEN`);
process.exitCode = bad || !same ? 1 : 0;
