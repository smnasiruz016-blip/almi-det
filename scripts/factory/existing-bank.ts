// RR-401 · the items AlmiDET already has.
// RR-419 (DET-01): FIRST the production bank as exported on 27 Nov 2026 (scripts/rr419/inputs/DB_DET_EXPORT.json, md5-pinned), because
// those rows carry their ids: a pack item that is already live ATTACHES its answers to that id instead of being skipped. Then the seed
// sources (no ids), as before. No database: the seed modules construct a PrismaClient at module scope, which does not connect.
import type { Existing } from "../../src/lib/factory/import";
import { readExport } from "../rr419/inputs";

export function textOf(payload: unknown): string {
  const p = (payload ?? {}) as { prompt?: unknown; part1?: { prompt?: unknown }; part2?: { prompt?: unknown } };
  return [p.prompt, p.part1?.prompt, p.part2?.prompt].filter((x): x is string => typeof x === "string").join("\n");
}

/** `live: false` reads the seed sources only: the bank as it stood when Pack 1 was imported (RR-401), which its proofs replay. */
export async function existingBank(opts: { live?: boolean } = {}): Promise<Existing[]> {
  process.env.DATABASE_URL ??= "postgresql://factory:factory@localhost:5432/factory";
  process.env.DATABASE_URL_UNPOOLED ??= process.env.DATABASE_URL;
  const live = opts.live === false ? [] : readExport().items.map((i) => ({ id: i.id, taskType: i.taskType, title: i.title, text: textOf(i.payload) }));
  const mods = await Promise.all([
    import("../seed/write-about-photo"),
    import("../seed/interactive-writing"),
    import("../seed/writing-sample"),
    import("../seed/interactive-listening"),
    import("../seed/speak-about-photo"),
    import("../seed/read-then-speak"),
    import("../seed/speaking-sample"),
  ]);
  const seeds = mods.flatMap((m) => m.ITEMS).map((i) => ({ taskType: String(i.taskType), title: i.title, text: textOf(i.payload) }));
  return [...live, ...seeds];
}
