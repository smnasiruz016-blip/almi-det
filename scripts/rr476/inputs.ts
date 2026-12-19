// RR-476 · everything the content checks read, from the files that ship. Used by the gate and by the insert script.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import type { Inputs, Manifest } from "../../src/lib/rr476/checks";
import type { ModelData } from "../../src/lib/factory/import";
import { built, liveWords, MODELS_FILE, readPack } from "./jobs";

const ROOT = process.cwd();
export const MANIFEST_FILE = join(ROOT, "src", "content", "rr476", "audio-manifest.json");

export function inputs(): Inputs {
  const words = createRequire(import.meta.url)("an-array-of-english-words") as string[];
  return {
    built: built(),
    pack: readPack(),
    shipped: JSON.parse(readFileSync(MODELS_FILE, "utf8")) as ModelData,
    liveWords: liveWords(),
    dictionary: new Set(words),
    manifest: existsSync(MANIFEST_FILE) ? (JSON.parse(readFileSync(MANIFEST_FILE, "utf8")) as Manifest) : {},
    clip: (url) => {
      const f = join(ROOT, "public", ...url.split("/").filter(Boolean));
      if (!existsSync(f)) return null;
      const b = readFileSync(f);
      return { sha256: createHash("sha256").update(b).digest("hex"), bytes: b.length };
    },
  };
}
