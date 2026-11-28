// RR-421 · lively-contrast gate. Pure node (CI runs it). Every text/background pair the lively kit paints (src/lively/tokens.ts) is
// checked for WCAG AA (4.5:1; 3:1 only for pairs marked large) using the colours in the product's theme (src/lively/theme.almidet.css).
// Also the skill pairs the pages use: each skill's -ink text on its tint, white on its -ink fill (active tab), and the -ink text on
// white. RED when any pair is below AA or a token is missing.   node scripts/gates/lively-contrast.mjs [themeFile]
import { readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const THEME = readFileSync(process.argv[2] ?? join(ROOT, "src/lively/theme.almidet.css"), "utf8");
const GLOBALS = readFileSync(join(ROOT, "src/app/globals.css"), "utf8");
const PAIRS_SRC = readFileSync(join(ROOT, "src/lively/tokens.ts"), "utf8");

const hex = (h) => { h = h.replace("#", ""); if (h.length === 3) h = [...h].map((c) => c + c).join(""); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = (h) => { const [r, g, b] = hex(h); return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b); };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

const vars = {};
for (const m of THEME.matchAll(/(--lv-[a-z0-9-]+):\s*(#[0-9a-fA-F]{3,6})/g)) vars[m[1]] = m[2];
for (const m of GLOBALS.matchAll(/(--color-skill-[a-z-]+):\s*(#[0-9a-fA-F]{3,6})/g)) vars[m[1]] = m[2];

const pairs = [...PAIRS_SRC.matchAll(/\{\s*fg:\s*"([^"]+)",\s*bg:\s*"([^"]+)"(?:,\s*large:\s*(true))?,\s*where:\s*"([^"]+)"/g)].map((m) => ({ fg: m[1], bg: m[2], large: Boolean(m[3]), where: m[4] }));
for (const s of ["listening", "speaking", "reading", "writing"]) {
  pairs.push({ fg: `--color-skill-${s}-ink`, bg: `--color-skill-${s}`, where: `${s} text on its tint` });
  pairs.push({ fg: "#ffffff", bg: `--color-skill-${s}-ink`, where: `white text on the active ${s} tab` });
  pairs.push({ fg: `--color-skill-${s}-ink`, bg: "#ffffff", where: `${s} ink on white` });
}

let fails = 0;
if (pairs.length < 15) { console.log("  [FAIL] src/lively/tokens.ts lists too few pairs"); fails++; }
for (const p of pairs) {
  const fg = p.fg.startsWith("#") ? p.fg : vars[p.fg];
  const bg = p.bg.startsWith("#") ? p.bg : vars[p.bg];
  if (!fg || !bg) { console.log(`  [FAIL] ${p.where}: token ${!fg ? p.fg : p.bg} is not set`); fails++; continue; }
  const r = ratio(fg, bg);
  const need = p.large ? 3 : 4.5;
  const ok = r >= need;
  if (!ok) fails++;
  console.log(`  [${ok ? "PASS" : "FAIL"}] ${p.where}: ${fg} on ${bg} = ${r.toFixed(2)}:1 (needs ${need})`);
}
console.log(fails ? `\nLIVELY CONTRAST GATE FAIL — ${fails} pair(s) below WCAG AA` : `\nLIVELY CONTRAST GATE PASS — ${pairs.length} pairs at WCAG AA`);
process.exitCode = fails ? 1 : 0;
