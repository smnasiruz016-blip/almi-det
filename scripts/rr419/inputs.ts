// RR-419 · the pinned inputs, read byte for byte and checked against the md5 the command gave (RR-419_command_v1.md §0). A changed
// input is a STOP for the part that uses it: nothing here "fixes" an input.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Export } from "../../src/lib/rr419/build";

export const INPUT_DIR = join(process.cwd(), "scripts", "rr419", "inputs");

export const PINNED_MD5: Record<string, string> = {
  "DET_RR419_content.json": "8c28612b9cb56bd99d39733850403b93",
  "AlmiDET_Pack2.md": "915190b390e9e8d2e10fc571bdfabc06",
  "DET_live_model_answers.json": "cc1db32c682ac7ff0c0ecad3c5f5d056",
  "AlmiDET_Content_Pack_RR419.md": "c74d4e5ae20843188024fe498b8b5a39",
  "DB_DET_EXPORT.json": "7fe7287e1b7d3bb845b494dfee1a78aa",
};

export function md5Problems(dir = INPUT_DIR): string[] {
  const out: string[] = [];
  for (const [f, want] of Object.entries(PINNED_MD5)) {
    let got = "";
    try { got = createHash("md5").update(readFileSync(join(dir, f))).digest("hex"); } catch { got = "(missing)"; }
    if (got !== want) out.push(`${f}: md5 ${got}, pinned ${want}`);
  }
  return out;
}

export function readInput<T = unknown>(name: keyof typeof PINNED_MD5 | string, dir = INPUT_DIR): T {
  const want = PINNED_MD5[name];
  const buf = readFileSync(join(dir, name));
  if (want) {
    const got = createHash("md5").update(buf).digest("hex");
    if (got !== want) throw new Error(`STOP: input ${name} has md5 ${got}, pinned ${want}. The input is not "fixed"; report it.`);
  }
  return (name.endsWith(".json") ? JSON.parse(buf.toString("utf8")) : buf.toString("utf8")) as T;
}

export const readContent = (dir = INPUT_DIR) => readInput<Parameters<typeof import("../../src/lib/rr419/build").buildTarget>[0]>("DET_RR419_content.json", dir);
export const readExport = (dir = INPUT_DIR) => readInput<Export>("DB_DET_EXPORT.json", dir);
