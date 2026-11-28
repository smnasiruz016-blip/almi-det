// RR-419 · the owner's run, for real, against a LOCAL Postgres (never production), with the owner's EXACT client (prisma443(): Prisma +
// @prisma/adapter-neon + the Neon serverless driver over a WebSocket, IPv4 only; here the WebSocket goes to a local proxy instead of
// Neon's port-443 endpoint). The database is built with this repo's migrations and filled from the 27 Nov export (250 items, 130 clips,
// with their own ids). RR-419 has NO migration, so "migration applied / not applied" is one state; the states that differ are:
//   A. production as exported: the plan NOT applied, then applied;
//   C. one live row edited after the export (drift): that ONE row and its clips are BLOCKED, the rest is written.
// Each: the dry run, "no YES → nothing written", the write (one interactive transaction, 300 s timeout), the readback, a second dry run
// (nothing to do). Plus: the deploy before the write inserts nothing (there is no seed step in the build).
// Every process is hidden and none is detached (windowsHide, no detached:true). Needs PostgreSQL binaries (PG_BIN).
//   npx tsx scripts/rr419/rr419-local-pg.test.ts
import { spawnSync, spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
import { PrismaClient, type Prisma } from "@prisma/client";
import { neonConfig } from "@neondatabase/serverless";
import { prisma443 } from "./db-443";
import { run } from "./apply-rr419";
import { startWsTcpProxy } from "./ws-tcp-proxy";
import { readExport } from "./inputs";

const PG_BIN = process.env.PG_BIN ?? "C:\\Program Files\\PostgreSQL\\18\\bin";
const exe = (n: string) => join(PG_BIN, process.platform === "win32" ? `${n}.exe` : n);
if (!existsSync(exe("initdb"))) { console.log(`SKIPPED — no PostgreSQL binaries at ${PG_BIN}`); process.exit(0); }

const PORT = 55800 + Math.floor(Math.random() * 300);
const DIR = mkdtempSync(join(tmpdir(), "rr419pg-"));
const sh = (cmd: string, args: string[], env: Record<string, string> = {}) => {
  const r = spawnSync(cmd, args, { windowsHide: true, encoding: "utf8", env: { ...process.env, ...env }, shell: false });
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(" ")}: ${r.stderr || r.stdout}`);
  return r.stdout;
};
const psql = (db: string, sql: string) => sh(exe("psql"), ["-h", "127.0.0.1", "-p", String(PORT), "-U", "postgres", "-d", db, "-v", "ON_ERROR_STOP=1", "-qAt", "-c", sql]).trim();
const local = (db: string) => `postgresql://postgres@127.0.0.1:${PORT}/${db}`;
const EX = readExport();
const DRIFT_ID = "cmsvam5cz001mqozgcu9pm4ne"; // Fill in the Blanks "Three valleys — A5"

async function fill(db: string) {
  const c = new PrismaClient({ datasources: { db: { url: local(db) } } });
  await c.detItem.createMany({ data: EX.items.map((r) => ({ ...r, taskType: r.taskType as never, difficulty: r.difficulty as never, payload: r.payload as Prisma.InputJsonValue, createdAt: new Date(r.createdAt) })) });
  await c.detItemAudio.createMany({ data: EX.audio.map((a) => ({ ...a })) });
  await c.$disconnect();
}
async function capture(f: () => Promise<number>): Promise<{ code: number; out: string }> {
  const lines: string[] = [], log = console.log;
  console.log = (...a: unknown[]) => { lines.push(a.map(String).join(" ")); };
  try { return { code: await f(), out: lines.join("\n") }; } finally { console.log = log; }
}

let pg: ReturnType<typeof spawn> | null = null;
let pass = 0, fail = 0;
(async () => {
  const t = async (name: string, f: () => Promise<void>) => { try { await f(); pass++; console.log(`  PASS  ${name}`); } catch (e) { fail++; console.log(`  FAIL  ${name}\n        ${String((e as Error).message).split("\n").slice(0, 10).join("\n        ")}`); } };
  try {
    sh(exe("initdb"), ["-D", DIR + "/data", "-U", "postgres", "-A", "trust", "-E", "UTF8"]);
    pg = spawn(exe("postgres"), ["-D", DIR + "/data", "-p", String(PORT), "-c", "listen_addresses=127.0.0.1"], { windowsHide: true, stdio: "ignore" });
    for (let i = 0; i < 60; i++) { if (spawnSync(exe("pg_isready"), ["-h", "127.0.0.1", "-p", String(PORT)], { windowsHide: true }).status === 0) break; await new Promise((r) => setTimeout(r, 500)); }
    psql("postgres", "CREATE DATABASE rr419a");
    // the schema exactly as production has it: this repo's own migrations
    sh(process.execPath, [join("node_modules", "prisma", "build", "index.js"), "migrate", "deploy"], { DATABASE_URL: local("rr419a"), DATABASE_URL_UNPOOLED: local("rr419a") });
    await fill("rr419a");
    psql("postgres", "CREATE DATABASE rr419c TEMPLATE rr419a");
    psql("rr419c", `UPDATE "DetItem" SET "guidanceNote" = 'edited after the export' WHERE id = '${DRIFT_ID}'`);

    await t("the deploy before the write inserts nothing: package.json has no seed step in build and no seed:prod", async () => {
      const pkg = JSON.parse(readFileSync("package.json", "utf8")) as { scripts: Record<string, string> };
      assert.ok(!/seed/.test(pkg.scripts.build), pkg.scripts.build);
      assert.equal(pkg.scripts["seed:prod"], undefined);
      assert.equal(psql("rr419a", `SELECT count(*) FROM "DetItem" WHERE id LIKE 'rr419-%'`), "0");
    });

    const proxy = await startWsTcpProxy(PORT);
    const owners = (db: string) => {
      const c = prisma443(`postgresql://postgres@ep-local-rr419.neon.tech/${db}`);
      neonConfig.useSecureWebSocket = false;
      neonConfig.wsProxy = () => `127.0.0.1:${proxy.port}/v2`;
      return c;
    };
    for (const [db, label, drift] of [["rr419a", "A: production as exported", false], ["rr419c", "C: one live row drifted", true]] as const) {
      const c = owners(db);
      await t(`${label} — the DRY RUN over the owner's Neon adapter (plan NOT applied)`, async () => {
        const r = await capture(() => run(c, { apply: false, yes: false }));
        mkdirSync(join("scripts", "rr419", "_work"), { recursive: true });
        writeFileSync(join("scripts", "rr419", "_work", `dryrun-${db}.txt`), r.out);
        assert.equal(r.code, 0, r.out);
        assert.match(r.out, /migration: none/);
        assert.match(r.out, /DET-01 model answers: 90 of 90 live Writing\/Speaking items have them; database writes: 0/);
        assert.match(r.out, drift ? /DET-03 Fill in the Blanks: 39 apply, 0 already, 1 blocked/ : /DET-03 Fill in the Blanks: 40 apply, 0 already, 0 blocked/);
        assert.match(r.out, /DET-09 Interactive Reading: 33 apply, 0 already, 0 blocked/);
        assert.match(r.out, /DET-07 Interactive Speaking: 15 apply, 0 already, 0 blocked/);
        assert.match(r.out, /DET-11 Audio clips \(free Edge voices\): 342 apply, 0 already, 0 blocked/);
        if (drift) assert.match(r.out, new RegExp(`BLOCKED DET-03 ${DRIFT_ID} .*now differs from the 27 Nov export \\(guidanceNote\\)`));
        assert.match(r.out, drift ? /total active: 232 → 282/ : /total active: 232 → 282/);
        assert.match(r.out, /DRY RUN: nothing written\./);
      });
      await t(`${label} — without YES nothing is written`, async () => {
        const r = await capture(() => run(c, { apply: true, yes: false }));
        assert.equal(r.code, 1);
        assert.match(r.out, /NOT WRITTEN/);
        assert.equal(psql(db, `SELECT count(*) FROM "DetItem" WHERE id LIKE 'rr419-%'`), "0");
        assert.equal(psql(db, `SELECT count(*) FROM "DetItemAudio" WHERE voice = 'alloy'`), "130");
      });
      await t(`${label} — the WRITE with YES (one transaction) and the readback: left to do 0 (plan APPLIED)`, async () => {
        const r = await capture(() => run(c, { apply: true, yes: true }));
        writeFileSync(join("scripts", "rr419", "_work", `write-${db}.txt`), r.out);
        assert.equal(r.code, 0, r.out);
        assert.match(r.out, drift ? /blocked 1, left to do 0\./ : /blocked 0, left to do 0\./);
      });
      await t(`${label} — a second dry run finds nothing to do`, async () => {
        const r = await capture(() => run(c, { apply: false, yes: false }));
        assert.equal(r.code, 0, r.out);
        assert.match(r.out, drift ? /rows: 0 to write \(0 new\), 309 already done, 1 blocked/ : /rows: 0 to write \(0 new\), 310 already done, 0 blocked/);
        assert.match(r.out, /clips: 0 to point, 342 already, 0 blocked/);
      });
      await t(`${label} — the database: nothing deleted, no paid voice left, retired sets inactive, the drifted row untouched`, async () => {
        assert.equal(psql(db, `SELECT count(*) FROM "DetItem"`), "328"); // 250 + 78 new, none deleted
        assert.equal(psql(db, `SELECT count(*) FROM "DetItem" WHERE active`), "282");
        assert.equal(psql(db, `SELECT count(*) FROM "DetItemAudio" WHERE voice = 'alloy'`), "0");
        assert.equal(psql(db, `SELECT count(*) FROM "DetItemAudio" WHERE "audioUrl" NOT LIKE '/audio/rr419/%'`), "0");
        assert.equal(psql(db, `SELECT count(*) FROM "DetItem" WHERE "taskType" = 'INTERACTIVE_SPEAKING' AND active AND payload->>'version' = '2'`), "5");
        assert.equal(psql(db, `SELECT count(*) FROM "DetItem" WHERE "taskType" = 'INTERACTIVE_READING' AND active AND payload->>'version' = '2'`), "15");
        assert.equal(psql(db, `SELECT count(*) FROM "DetItem" WHERE "taskType" = 'INTERACTIVE_READING' AND NOT active`), "18");
        assert.equal(psql(db, `SELECT count(*) FROM "DetItem" WHERE "taskType" = 'READ_AND_SELECT' AND payload::text LIKE '%sceptical%'`), "0");
        if (drift) assert.equal(psql(db, `SELECT "guidanceNote" FROM "DetItem" WHERE id = '${DRIFT_ID}'`), "edited after the export");
        else assert.match(psql(db, `SELECT "guidanceNote" FROM "DetItem" WHERE id = '${DRIFT_ID}'`), /Only an exact spelling counts/);
      });
      await c.$disconnect();
    }
    proxy.server.close();
  } finally {
    if (pg?.pid) spawnSync(exe("pg_ctl"), ["-D", DIR + "/data", "stop", "-m", "immediate"], { windowsHide: true });
    try { rmSync(DIR, { recursive: true, force: true }); } catch { /* the data dir can stay locked a moment on Windows */ }
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exitCode = fail ? 1 : 0;
})();
