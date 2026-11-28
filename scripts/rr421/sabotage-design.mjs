// RR-421 · sabotage proof for the design v2 gates. Each planted fault must turn its gate RED, and the clean state must be GREEN.
//   1. a fake "★ 4.9 from 2,000 students" line on the home page → public-honesty gate RED (scripts/rr419/sabotage-public.mts, which also
//      plants "Literacy" and "unscored" and restores the page byte for byte)
//   2. a low-contrast brand text colour in a TEMPORARY copy of the theme → lively-contrast gate RED (the real theme is never touched)
// Child processes are hidden and never detached.   node scripts/rr421/sabotage-design.mjs
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const run = (args) => spawnSync(process.execPath, args, { windowsHide: true, encoding: "utf8" });
let bad = 0;
const say = (ok, name, detail) => { if (!ok) bad++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` · ${detail}` : ""}`); };

// 1 · public honesty
const pub = run([join("node_modules", "tsx", "dist", "cli.mjs"), join("scripts", "rr419", "sabotage-public.mts")]);
const out = `${pub.stdout}${pub.stderr}`;
say(pub.status === 0 && /PASS\s+review stars \+ student count on the home page: injected → RED; restored → GREEN/.test(out), 'fake "4.9 ★ from 2,000 students" on the home page → public-honesty RED, restored → GREEN', out.match(/home page restored byte for byte: \w+/)?.[0]);

// 2 · lively contrast
const clean = run([join("scripts", "gates", "lively-contrast.mjs")]);
const dir = mkdtempSync(join(tmpdir(), "rr421-theme-"));
const theme = readFileSync(join("src", "lively", "theme.almidet.css"), "utf8").replace(/--lv-brand-ink:\s*#[0-9a-fA-F]{6}/, "--lv-brand-ink: #f6a531");
writeFileSync(join(dir, "theme.css"), theme);
const red = run([join("scripts", "gates", "lively-contrast.mjs"), join(dir, "theme.css")]);
rmSync(dir, { recursive: true, force: true });
say(clean.status === 0 && red.status === 1 && /FAIL\] brand-coloured text on white/.test(red.stdout), "low-contrast brand text in a copy of the theme → lively-contrast RED; the real theme → GREEN");

console.log(`\n${bad ? "FAIL" : "PASS"} — ${2 - bad} of 2 sabotages turned RED, and the clean state is GREEN`);
process.exitCode = bad ? 1 : 0;
