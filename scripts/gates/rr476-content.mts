// RR-476 gate · the December 2026 items, exactly as the insert writes them (src/lib/rr476/checks.ts). No database, no network.
//   npx tsx scripts/gates/all.mts --only=rr476-content
//   npx tsx scripts/gates/rr476-content.mts --red=all     each injected fault must turn its own check RED
import { defineGate } from "./_bank.mjs";
import type { Inputs } from "../../src/lib/rr476/checks";

const load = async () => {
  const { inputs } = await import("../rr476/inputs");
  const { rr476Problems } = await import("../../src/lib/rr476/checks");
  return { inputs, rr476Problems };
};

export default defineGate("rr476-content", async () => {
  const { inputs, rr476Problems } = await load();
  const x = inputs();
  const all = rr476Problems(x);
  const n: Record<string, number> = {};
  for (const r of x.built.rows) n[r.id.split("-")[1]] = (n[r.id.split("-")[1]] ?? 0) + 1;
  return {
    findings: all.map((f) => ({ severity: "FAIL" as const, code: f.code, message: f.text })),
    report: [`${x.built.rows.length} new items (${Object.entries(n).map(([k, v]) => `${k} ${v}`).join(", ")}), ${x.built.clips.length} clips, ${x.built.skipped.length} left out; ${all.length} problem(s)`],
  };
});

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
const row = (x: Inputs, kind: string) => x.built.rows.find((r) => r.id.startsWith(`rr476-${kind}-`))! as unknown as Any;

const FAULTS: Record<string, { code: string; apply: (x: Inputs) => void }> = {
  "item-missing": { code: "COUNT", apply: (x) => { x.built.rows.splice(x.built.rows.findIndex((r) => r.id.startsWith("rr476-il-")), 1); } },
  "fake-word-is-real": { code: "WORDS", apply: (x) => { const w = row(x, "rs").payload.words.find((v: Any) => !v.real); (x.dictionary as Set<string>).add(w.text.toLowerCase()); } },
  "word-already-live": { code: "WORDS", apply: (x) => { (x.liveWords as Set<string>).add(row(x, "rs").payload.words[0].text.toLowerCase()); } },
  "word-key-flipped": { code: "KEY", apply: (x) => { const w = row(x, "rs").payload.words[0]; w.real = !w.real; } },
  "gap-key-wrong": { code: "KEY", apply: (x) => { const b = row(x, "fib").payload.passage.find((c: Any) => c.kind === "blank"); b.missingLetters = `${b.missingLetters}x`; } },
  "reading-key-wrong": { code: "KEY", apply: (x) => { const q = row(x, "ir").payload.idea; q.correctId = q.options.find((o: Any) => o.id !== q.correctId).id; } },
  "reply-key-wrong": { code: "KEY", apply: (x) => { const t = row(x, "il").payload.turns[0]; t.correct = (t.correct + 1) % t.options.length; } },
  "no-explanation": { code: "EXPLAIN", apply: (x) => { delete row(x, "il").payload.turns[0].reason; } },
  "british-refused": { code: "KEY", apply: (x) => { const b = x.built.rows.find((r) => r.id === "rr476-rac-07")!.payload as Any; b.passage.find((c: Any) => c.kind === "blank" && c.alsoAccept?.includes("nise")).alsoAccept = []; } },
  "why-by-position": { code: "EXPLAIN", apply: (x) => { row(x, "ir").payload.reasons.title = "The first title covers the whole passage."; } },
  "answer-time-wrong": { code: "SHAPE", apply: (x) => { row(x, "is").payload.maxSeconds = 45; } },
  "no-follow-up-choice": { code: "SHAPE", apply: (x) => { const t = row(x, "is").payload.topics[0]; t.pool = t.pool.slice(0, 2); } },
  "no-model": { code: "MODEL", apply: (x) => { x.shipped.items = x.shipped.items.filter((i) => i.liveItemId !== row(x, "ws").id); } },
  "retired-as-current": { code: "RETIRED", apply: (x) => { delete row(x, "rtw").payload.variant; } },
  "no-clip": { code: "AUDIO", apply: (x) => { x.clip = () => null; } },
  "clip-other-words": { code: "AUDIO", apply: (x) => { const c = x.built.clips[0]; x.manifest[`${c.itemId}/${c.seg}`] = { ...x.manifest[`${c.itemId}/${c.seg}`], heard: "something else entirely" }; } },
};

if (process.argv[1]?.endsWith("rr476-content.mts") && process.argv.includes("--red=all")) {
  const { inputs, rr476Problems } = await load();
  const clean = rr476Problems(inputs());
  let wrong = 0;
  if (clean.length) { console.log(`the content is not clean, so a fault proves nothing: ${clean.length} problem(s)`); wrong++; }
  for (const [name, f] of Object.entries(FAULTS)) {
    const x = inputs();
    f.apply(x);
    const found = rr476Problems(x).filter((p) => p.code === f.code);
    if (!found.length) wrong++;
    console.log(`  fault ${name.padEnd(20)} → ${found.length ? `RED by ${f.code}: ${found[0].text}` : "still GREEN (the gate is blind)"}`);
  }
  console.log(wrong ? `\nRR-476 --red: ${wrong} NOT caught` : `\nRR-476 --red: all ${Object.keys(FAULTS).length} faults caught, each by its own check`);
  process.exit(wrong ? 1 : 0);
}
