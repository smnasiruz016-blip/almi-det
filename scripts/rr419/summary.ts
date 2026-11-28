// RR-419 · prints the target the owner's write would apply to the 27 Nov export (no database). npx tsx scripts/rr419/summary.ts
import { buildTarget } from "../../src/lib/rr419/build";
import { readContent, readExport } from "./inputs";

const t = buildTarget(readContent(), readExport());
const byGap: Record<string, { updates: number; creates: number }> = {};
for (const u of t.updates) for (const w of u.why) { const g = w.split(" ")[0]; (byGap[g] ??= { updates: 0, creates: 0 }).updates++; }
for (const c of t.creates) (byGap[c.gap] ??= { updates: 0, creates: 0 }).creates++;
console.log("rows changed in place:", t.updates.length, "· new rows:", t.creates.length, "· audio rows:", t.audio.length, `(replacing ${t.audio.filter((a) => a.from).length} live clips, ${t.audio.filter((a) => !a.from).length} new)`);
console.log(byGap);
const types = [...new Set([...Object.keys(t.activeBefore), ...Object.keys(t.activeAfter)])].sort();
for (const k of types) console.log(`  ${k.padEnd(24)} ${String(t.activeBefore[k] ?? 0).padStart(3)} → ${t.activeAfter[k] ?? 0}`);
const sum = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);
console.log(`  total active ${sum(t.activeBefore)} → ${sum(t.activeAfter)}`);
const voices: Record<string, number> = {};
for (const a of t.audio) voices[a.voice] = (voices[a.voice] ?? 0) + 1;
console.log(voices);
