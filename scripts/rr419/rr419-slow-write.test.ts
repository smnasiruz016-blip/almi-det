// RR-419 fix 1 · the owner's write on a SLOW line, for real, against a LOCAL Postgres (never production), with the owner's exact client
// (prisma443(): Prisma + Neon adapter + Neon serverless driver over a WebSocket, IPv4 only). The local WebSocket proxy delays every chunk
// in both directions, so ONE round trip costs at least ROUND_TRIP_MS (measured, printed).
//   A. production as exported: the dry run with --expect-untouched says UNTOUCHED (310 apply, 0 already, 0 blocked); the batched write
//      finishes well under the 45-minute limit; readback blocked 0, left to do 0; a second dry run has nothing to do.
//   B. SABOTAGE: the same write with the transaction limit forced to 3 s must fail AND roll back fully: the database checksum is
//      byte-identical before and after, 0 new rows, 130 paid-voice clips still there.
//   C. a partly written bank (what a non-rolled-back timeout would leave): --expect-untouched must STOP (exit 2) and write nothing.
// Every process is hidden; none is detached.   npx tsx scripts/rr419/rr419-slow-write.test.ts
import { spawnSync, spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
import { PrismaClient, type Prisma } from "@prisma/client";
import { neonConfig } from "@neondatabase/serverless";
import { prisma443 } from "./db-443";
import { run } from "./apply-rr419";
import { startWsTcpProxy } from "./ws-tcp-proxy";
import { readExport } from "./inputs";

const ROUND_TRIP_MS = 320; // ≥ 300 ms per round trip (160 ms each way)
const PG_BIN = process.env.PG_BIN ?? "C:\\Program Files\\PostgreSQL\\18\\bin";
const exe = (n: string) => join(PG_BIN, process.platform === "win32" ? `${n}.exe` : n);
if (!existsSync(exe("initdb"))) { console.log(`SKIPPED — no PostgreSQL binaries at ${PG_BIN}`); process.exit(0); }

const PORT = 56200 + Math.floor(Math.random() * 300);
const DIR = mkdtempSync(join(tmpdir(), "rr419slow-"));
const sh = (cmd: string, args: string[], env: Record<string, string> = {}) => {
  const r = spawnSync(cmd, args, { windowsHide: true, encoding: "utf8", env: { ...process.env, ...env }, shell: false });
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(" ")}: ${r.stderr || r.stdout}`);
  return r.stdout;
};
const psql = (db: string, sql: string) => sh(exe("psql"), ["-h", "127.0.0.1", "-p", String(PORT), "-U", "postgres", "-d", db, "-v", "ON_ERROR_STOP=1", "-qAt", "-c", sql]).trim();
const local = (db: string) => `postgresql://postgres@127.0.0.1:${PORT}/${db}`;
const EX = readExport();
/** a checksum of everything the write could touch */
const checksum = (db: string) => psql(db, `SELECT md5(coalesce((SELECT string_agg(row_to_json(d)::text, '|' ORDER BY id) FROM "DetItem" d), '') || coalesce((SELECT string_agg(concat_ws(',', "itemId", seg, "audioUrl", voice, "durationSec", chars), '|' ORDER BY "itemId", seg) FROM "DetItemAudio"), ''))`);

async function fill(db: string) {
  const c = new PrismaClient({ datasources: { db: { url: local(db) } } });
  await c.detItem.createMany({ data: EX.items.map((r) => ({ ...r, taskType: r.taskType as never, difficulty: r.difficulty as never, payload: r.payload as Prisma.InputJsonValue, createdAt: new Date(r.createdAt) })) });
  await c.detItemAudio.createMany({ data: EX.audio.map((a) => ({ ...a })) });
  await c.$disconnect();
}
async function capture(f: () => Promise<number>): Promise<{ code: number; out: string; err?: string }> {
  const lines: string[] = [], log = console.log;
  console.log = (...a: unknown[]) => { lines.push(a.map(String).join(" ")); };
  try { return { code: await f(), out: lines.join("\n") }; } catch (e) { return { code: -1, out: lines.join("\n"), err: String((e as Error).message) }; } finally { console.log = log; }
}

let pg: ReturnType<typeof spawn> | null = null;
let pass = 0, fail = 0;
(async () => {
  const t = async (name: string, f: () => Promise<void>) => { try { await f(); pass++; console.log(`  PASS  ${name}`); } catch (e) { fail++; console.log(`  FAIL  ${name}\n        ${String((e as Error).message).split("\n").slice(0, 10).join("\n        ")}`); } };
  try {
    sh(exe("initdb"), ["-D", DIR + "/data", "-U", "postgres", "-A", "trust", "-E", "UTF8"]);
    pg = spawn(exe("postgres"), ["-D", DIR + "/data", "-p", String(PORT), "-c", "listen_addresses=127.0.0.1"], { windowsHide: true, stdio: "ignore" });
    for (let i = 0; i < 60; i++) { if (spawnSync(exe("pg_isready"), ["-h", "127.0.0.1", "-p", String(PORT)], { windowsHide: true }).status === 0) break; await new Promise((r) => setTimeout(r, 500)); }
    psql("postgres", "CREATE DATABASE slowa");
    sh(process.execPath, [join("node_modules", "prisma", "build", "index.js"), "migrate", "deploy"], { DATABASE_URL: local("slowa"), DATABASE_URL_UNPOOLED: local("slowa") });
    await fill("slowa");
    psql("postgres", "CREATE DATABASE slowb TEMPLATE slowa");
    psql("postgres", "CREATE DATABASE slowc TEMPLATE slowa");
    // C: one row already written (as if a timed-out write had NOT rolled back)
    psql("slowc", `UPDATE "DetItem" SET payload = jsonb_set(payload, '{bullets}', '["x","y","z"]') WHERE id = 'cmsvam5d1003iqozgdrkgrse2'`);

    const proxy = await startWsTcpProxy(PORT, ROUND_TRIP_MS / 2);
    const owners = (db: string) => {
      const c = prisma443(`postgresql://postgres@ep-local-rr419.neon.tech/${db}`);
      neonConfig.useSecureWebSocket = false;
      neonConfig.wsProxy = () => `127.0.0.1:${proxy.port}/v2`;
      return c;
    };
    mkdirSync(join("scripts", "rr419", "_work"), { recursive: true });
    const report: string[] = [];

    const a = owners("slowa");
    await t(`the line is slow: one round trip costs at least ${ROUND_TRIP_MS - 20} ms (measured)`, async () => {
      await a.$queryRaw`SELECT 1`;
      const t0 = Date.now();
      for (let i = 0; i < 5; i++) await a.$queryRaw`SELECT 1`;
      const rtt = (Date.now() - t0) / 5;
      report.push(`measured round trip: ${Math.round(rtt)} ms`);
      assert.ok(rtt >= ROUND_TRIP_MS - 20, `round trip ${rtt} ms`);
    });
    await t("A: the dry run with --expect-untouched says UNTOUCHED: 310 rows apply, 0 already, 0 blocked", async () => {
      const r = await capture(() => run(a, { apply: false, yes: false, expectUntouched: true }));
      writeFileSync(join("scripts", "rr419", "_work", "slow-dryrun.txt"), r.out);
      assert.equal(r.code, 0, r.out + (r.err ?? ""));
      assert.match(r.out, /UNTOUCHED: production is exactly as exported/);
      assert.match(r.out, /rows: 310 to write \(78 new\), 0 already done, 0 blocked · clips: 342 to point, 0 already, 0 blocked/);
      assert.match(r.out, /total active: 232 → 282/);
    });
    await t("A: the batched write on the slow line finishes well under the 45-minute limit; readback blocked 0, left to do 0", async () => {
      const t0 = Date.now();
      const r = await capture(() => run(a, { apply: true, yes: true }));
      const secs = Math.round((Date.now() - t0) / 1000);
      writeFileSync(join("scripts", "rr419", "_work", "slow-write.txt"), r.out);
      report.push(`slow-line write: ${secs} s, ${(r.out.match(/written \d+ of \d+/g) ?? []).length} progress lines`);
      assert.equal(r.code, 0, r.out + (r.err ?? ""));
      assert.match(r.out, /652 changes in 28 statements/);
      assert.match(r.out, /blocked 0, left to do 0\./);
      assert.ok(secs < 300, `took ${secs} s: not well under the limit`);
    });
    await t("A: a second dry run finds nothing to do", async () => {
      const r = await capture(() => run(a, { apply: false, yes: false }));
      assert.match(r.out, /rows: 0 to write \(0 new\), 310 already done, 0 blocked · clips: 0 to point, 342 already, 0 blocked/);
      assert.equal(psql("slowa", `SELECT count(*) FROM "DetItem" WHERE active`), "282");
      assert.equal(psql("slowa", `SELECT count(*) FROM "DetItemAudio" WHERE voice = 'alloy'`), "0");
    });
    await a.$disconnect();

    const b = owners("slowb");
    await t("B SABOTAGE: transaction limit forced to 3 s → the write fails AND rolls back fully (checksum identical, 0 new rows)", async () => {
      const before = checksum("slowb");
      const r = await capture(() => run(b, { apply: true, yes: true, txTimeoutMs: 3000 }));
      writeFileSync(join("scripts", "rr419", "_work", "slow-sabotage.txt"), `${r.out}\n${r.err ?? ""}`);
      assert.equal(r.code, -1, "the write should have failed");
      assert.match(r.err ?? "", /Transaction|timeout|closed|expired/i);
      await new Promise((res) => setTimeout(res, 2000));
      assert.equal(checksum("slowb"), before, "the database changed: NOT rolled back");
      assert.equal(psql("slowb", `SELECT count(*) FROM "DetItem" WHERE id LIKE 'rr419-%'`), "0");
      assert.equal(psql("slowb", `SELECT count(*) FROM "DetItemAudio" WHERE voice = 'alloy'`), "130");
      report.push(`sabotage: limit 3 s → failed (${(r.err ?? "").slice(0, 90)}…), checksum unchanged`);
    });
    await t("B: after the failed write, --expect-untouched still says UNTOUCHED (310 apply)", async () => {
      const r = await capture(() => run(b, { apply: false, yes: false, expectUntouched: true }));
      assert.equal(r.code, 0, r.out);
      assert.match(r.out, /rows: 310 to write \(78 new\), 0 already done, 0 blocked/);
    });
    await b.$disconnect();

    const c = owners("slowc");
    await t("C: a partly written bank → --expect-untouched STOPS (exit 2) and writes nothing", async () => {
      const before = checksum("slowc");
      const r = await capture(() => run(c, { apply: true, yes: true, expectUntouched: true }));
      assert.equal(r.code, 2, r.out);
      assert.match(r.out, /STOP: production is NOT as exported: \d+ already written/);
      assert.equal(checksum("slowc"), before);
    });
    await c.$disconnect();
    proxy.server.close();
    writeFileSync(join("scripts", "rr419", "_work", "slow-report.txt"), report.join("\n") + "\n");
    console.log(report.map((l) => `  · ${l}`).join("\n"));
  } finally {
    if (pg?.pid) spawnSync(exe("pg_ctl"), ["-D", DIR + "/data", "stop", "-m", "immediate"], { windowsHide: true });
    try { rmSync(DIR, { recursive: true, force: true }); } catch { /* may stay locked a moment on Windows */ }
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exitCode = fail ? 1 : 0;
})();
