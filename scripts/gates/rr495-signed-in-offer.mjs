// RR-495 · a signed-in learner is never offered "try free for 48 hours" or sent to sign up (their 48 hours began when the account was
// made: src/lib/billing/taste.ts). The home page and /free are static, so every such line there must sit in a signed-out branch
// (<BySignIn signedOut=…> or <SignedOutOnly>); /pricing reads the session, so its offer must depend on `user`.
// Pure node, no install. RED when a line is added outside a signed-out branch.  node scripts/gates/rr495-signed-in-offer.mjs [--red]
import { readFileSync } from "node:fs";

const OFFER = /try free|free for 48 hours|free to try|href="\/signup"|Start practicing free|Create a free account|Log in</i;
const fails = [];
const ok = (cond, name) => { if (!cond) fails.push(name); console.log(`  [${cond ? "PASS" : "FAIL"}] ${name}`); };

export function unguarded(src) {
  const lines = src.split(/\r?\n/), bad = [];
  lines.forEach((l, i) => {
    if (!OFFER.test(l) || /^\s*(\/\/|\*|\/\*)/.test(l)) return;
    const before = lines.slice(Math.max(0, i - 6), i + 1).join("\n");
    const at = before.length - l.length + l.search(OFFER); // judge the branch at the offer words, not at the end of the line
    const open = before.lastIndexOf("signedOut=", at), shut = before.lastIndexOf("signedIn=", at);
    const inSignedOut = open >= 0 && open > shut;
    const inOnly = /<SignedOutOnly>/.test(before) && !/<\/SignedOutOnly>/.test(before.slice(before.lastIndexOf("<SignedOutOnly>")));
    const isConst = /^\s*const (TASTE_LINE|COST_SIGNED_IN|PRICE_SIGNED_IN)\b/.test(l) || /^\s*a: "The objective Reading/.test(l);
    if (!inSignedOut && !inOnly && !isConst) bad.push(`${i + 1}: ${l.trim().slice(0, 100)}`);
  });
  return bad;
}

const run = (files) => {
  for (const f of ["src/app/page.tsx", "src/app/free/page.tsx"]) {
    const bad = unguarded(files[f]);
    ok(bad.length === 0, `${f}: every offer or sign-up line is in a signed-out branch${bad.length ? ` (${bad.join(" | ")})` : ""}`);
  }
  const home = files["src/app/page.tsx"];
  ok(/line === TASTE_LINE \? <BySignIn signedOut=\{line\}/.test(home), "home: the pricing list's offer line is shown by sign-in state");
  ok(/f\.q === "How much does AlmiDET cost\?" \? <BySignIn signedOut=\{f\.a\}/.test(home), "home: the cost answer is shown by sign-in state");
  ok(/\{user \? \(/.test(files["src/app/pricing/page.tsx"]) && /Try free for <span/.test(files["src/app/pricing/page.tsx"]), "pricing: the offer headline depends on the signed-in user");
};

const files = Object.fromEntries(["src/app/page.tsx", "src/app/free/page.tsx", "src/app/pricing/page.tsx"].map((f) => [f, readFileSync(f, "utf8")]));
if (process.argv.includes("--red")) {
  // each planted fault must turn the gate RED
  const plant = [
    ["src/app/page.tsx", (s) => s.replace("<BySignIn signedOut={TASTE_LINE} signedIn={PRICE_SIGNED_IN} />", "Try free for 48 hours, no card.")],
    ["src/app/free/page.tsx", (s) => s.replace(/<BySignIn\s+signedOut=\{<Link href="\/signup"/, "<div>{<Link href=\"/signup\"")],
    ["src/app/pricing/page.tsx", (s) => s.replace("{user ? (", "{false ? (")],
  ];
  let blind = 0;
  run(files);
  if (fails.length) { console.log("\nthe clean files are RED, so a planted fault proves nothing"); process.exit(1); }
  for (const [f, change] of plant) {
    const copy = { ...files, [f]: change(files[f]) };
    if (copy[f] === files[f]) { console.log(`  planted fault in ${f} did not apply`); blind++; continue; }
    fails.length = 0; run(copy);
    if (!fails.length) { console.log(`  BLIND: fault in ${f} stayed GREEN`); blind++; }
  }
  console.log(blind ? `\nRR-495 signed-in offer --red: ${blind} fault(s) NOT caught` : "\nRR-495 signed-in offer --red: every planted fault caught");
  process.exit(blind ? 1 : 0);
}
run(files);
console.log(fails.length ? "\nSIGNED-IN OFFER GATE FAIL" : "\nSIGNED-IN OFFER GATE PASS");
process.exit(fails.length ? 1 : 0);
