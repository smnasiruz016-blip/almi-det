// RR-419 · DET-01 dry check (no network): parse Pack 2 with the repo's own parser, import it against the live bank with an EMPTY
// grammar result, and report how many live items the answers attach to. The real import (with the grammar gate) is
// scripts/factory/import-pack.mts.
import { parsePack } from "../../src/lib/factory/pack";
import { importPacks } from "../../src/lib/factory/import";
import { existingBank } from "../factory/existing-bank";
import { readInput } from "./inputs";

const pack = parsePack(readInput<string>("AlmiDET_Pack2.md"), "AlmiDET_Pack2.md");
const res = importPacks([pack], () => [], await existingBank());
const attached = res.data.items.filter((i) => i.liveItemId);
console.log(`items ${pack.items.length} · imported ${res.data.items.length} · attached to live ${attached.length} · answers ${attached.reduce((n, i) => n + i.answers.length, 0)} · blocked ${res.blocked.length} · skipped ${res.skippedDuplicates.length}`);
for (const b of res.blocked) console.log("  BLOCKED", b.where, b.reasons.join("; "));
for (const s of res.skippedDuplicates) console.log("  SKIPPED", s);
