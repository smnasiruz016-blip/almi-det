// RR-419 · the public-honesty gate. Pure node (no install, no database, no secrets), so CI can run it as it is; gate:all
// runs it too. Comments are stripped first: it reads what a learner can be shown, not what a developer wrote about it.
// RED when, in any learner-visible source (public pages, the app's practice pages, result and dashboard components, the task
// registry, the score labels, the practice notes, the e-mails):
//   PH1  a retired DET subscore name appears (Literacy, Comprehension, Conversation, Production) — DET-14
//   PH2  anything says the Writing or Speaking Sample is "unscored" — DET-15
//   PH3  British "practise/practising/practised" — DET-19
//   PH4  social proof AlmiDET does not have: review stars, a rating out of 5, "N students/learners/users/reviews",
//        testimonials, "featured in", "as seen in", "trusted by" — design addendum hard line (public marketing files only)
//   PH5  an unofficial word minimum in a task description ("at least 50 words", "100–130+") — DET-16
//   PH6  a skill tint's text shade is below WCAG AA 4.5:1 on its own fill
//   PH7  the home page has a fixed width wider than a 430 px phone (w-[NNNpx], min-w-[NNNpx], NNN > 430)
// Run: node scripts/gates/public-honesty.mjs
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { pathToFileURL } from "node:url";

const walk = (root, d) =>
  !existsSync(d) ? [] : readdirSync(d).flatMap((n) => {
    const f = join(d, n);
    const s = statSync(f);
    return s.isDirectory() ? walk(root, f) : /\.(tsx?|jsx?|mjs)$/.test(n) ? [f] : [];
  });

/** strip // and /* *\/ comments without touching "//" inside strings (URLs) */
export function stripComments(t) {
  let out = "", i = 0, q = null;
  while (i < t.length) {
    const c = t[i], n = t[i + 1];
    if (q) { out += c; if (c === "\\") { out += n ?? ""; i += 2; continue; } if (c === q) q = null; i++; continue; }
    if (c === '"' || c === "'" || c === "`") { q = c; out += c; i++; continue; }
    if (c === "/" && n === "/" && t[i - 1] !== ":") { while (i < t.length && t[i] !== "\n") i++; continue; }
    if (c === "/" && n === "*") { const e = t.indexOf("*/", i + 2); i = e < 0 ? t.length : e + 2; continue; }
    out += c; i++;
  }
  return out;
}

const hex = (h) => { h = h.replace("#", ""); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = (h) => { const [r, g, b] = hex(h); return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b); };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

export function checkPublicHonesty(ROOT = process.cwd()) {
  const rel = (f) => relative(ROOT, f).split(sep).join("/");
  const src = (p) => join(ROOT, p);
  const files = [
    ...walk(ROOT, src("src/app")).filter((f) => !/src\/app\/(admin|api)\//.test(rel(f))),
    ...walk(ROOT, src("src/components")),
    src("src/lib/det/registry.ts"),
    src("src/lib/det/types.ts"),
    src("src/lib/det/official-facts.ts"),
    src("src/lib/det/dashboard.ts"),
    src("src/lib/det/tasks/writing-sample.ts"),
    src("src/lib/det/tasks/spoken-rubric.ts"),
    src("src/lib/email.ts"),
  ].filter((f) => existsSync(f));
  const MARKETING = /^src\/(app\/(page|layout)\.tsx|app\/pricing\/|app\/\(auth\)\/|components\/(GlobalHeader|GlobalFooter|HeaderMobileMenu|MobileStartBar|almiworld\/|nav\/|det\/TaskTabs|det\/SkillLoop|almi-dashboard\/))/;

  const lines = [];
  const fails = [];
  const ok = (cond, name, items = []) => {
    if (!cond) fails.push({ name, items });
    lines.push(`  [${cond ? "PASS" : "FAIL"}] ${name}`);
    if (!cond) for (const it of items.slice(0, 12)) lines.push(`         ${it}`);
  };
  const hits = (re, filter = () => true) => {
    const out = [];
    for (const f of files) {
      const p = rel(f);
      if (!filter(p)) continue;
      const t = stripComments(readFileSync(f, "utf8"));
      t.split("\n").forEach((l, i) => { for (const m of l.matchAll(re)) out.push(`${p}:${i + 1}: ${m[0]}`); });
    }
    return out;
  };

  // "Summarize the Conversation" is the official name of an Interactive Listening part, not a subscore.
  const ph1 = hits(/\b(Literacy|Comprehension|Production)\b|\bConversation\b(?<!Summarize the Conversation)|["'`](literacy|comprehension|conversation|production)["'`]\s*:|\b(literacy|comprehension|production)\s*:\s*(null|\[)/g);
  ok(ph1.length === 0, `PH1 no retired subscore name (Literacy, Comprehension, Conversation, Production) in ${files.length} learner-visible files`, ph1);
  const ph2 = hits(/unscored|not scored|isn['’]t scored|without a score/gi);
  ok(ph2.length === 0, "PH2 nothing says the Writing or Speaking Sample is unscored", ph2);
  const ph3 = hits(/\b[Pp]ractis(e|es|ed|ing)\b/g);
  ok(ph3.length === 0, "PH3 American spelling: no 'practise'", ph3);
  const ph4 = hits(/★|⭐|\b[1-5](\.\d)?\s*(\/\s*5|out of 5|stars?)\b|\b\d[\d,.]*\s*\+?\s*(k\s*)?(students|learners|users|reviews|ratings|test[- ]takers)\b|testimonial|featured in|as seen in|trusted by/gi, (p) => MARKETING.test(p));
  ok(ph4.length === 0, "PH4 no review stars, ratings, user counts, testimonials or media/partner claims on public marketing pages", ph4);
  // an official count like "15–18 words" (Read and Select, per test) is a fact, not a minimum; "100–130+ words" is a minimum
  const ph5 = hits(/at least \d+ words|\b\d{2,3}\s*[–-]\s*\d{2,3}\+\s*words/gi, (p) => /registry\.ts|official-facts|app\/page\.tsx|TaskTabs|app\/\(app\)\/practice/.test(p));
  ok(ph5.length === 0, "PH5 no unofficial word minimum in a task description", ph5);

  const css = existsSync(src("src/app/globals.css")) ? readFileSync(src("src/app/globals.css"), "utf8") : "";
  const tok = (n) => css.match(new RegExp(`--color-skill-${n}:\\s*(#[0-9a-fA-F]{6})`))?.[1];
  const bad = [];
  for (const s of ["listening", "speaking", "reading", "writing"]) {
    const bg = tok(s), ink = tok(`${s}-ink`);
    if (!bg || !ink) { bad.push(`${s}: tint or ink token missing`); continue; }
    const r = ratio(ink, bg), rw = ratio(ink, "#ffffff");
    if (r < 4.5 || rw < 4.5) bad.push(`${s}: ink ${ink} is ${r.toFixed(2)}:1 on ${bg}, ${rw.toFixed(2)}:1 on white`);
  }
  ok(bad.length === 0, "PH6 every skill tint's text shade is at least 4.5:1 on its fill and on white", bad);

  const home = existsSync(src("src/app/page.tsx")) ? stripComments(readFileSync(src("src/app/page.tsx"), "utf8")) : "";
  const wide = [...home.matchAll(/\b(min-)?w-\[(\d+)px\]/g)].filter((m) => Number(m[2]) > 430).map((m) => m[0]);
  ok(home.length > 0 && wide.length === 0, "PH7 the home page has no fixed width wider than a 430 px phone", wide);

  return { fails, lines };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const { fails, lines } = checkPublicHonesty();
  console.log(lines.join("\n"));
  console.log(fails.length ? `\nPUBLIC HONESTY GATE FAIL (${fails.length})` : "\nPUBLIC HONESTY GATE PASS");
  process.exitCode = fails.length ? 1 : 0;
}
