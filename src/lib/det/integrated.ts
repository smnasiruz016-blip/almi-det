// RR-476 · the four INTEGRATED subscores of the official score report. Since July 2024 a Duolingo English Test report shows eight
// subscores: the four individual ones (Reading, Listening, Writing, Speaking) and four integrated ones, each the average of two of them
// (DET Scoring Guide for Teachers, 2026). This is the only file, with the report that shows them, where their names may appear: they are
// never presented as the test's main subscores (gate public-honesty PH1).
//
// An average that falls between two scores is rounded UP to the next 0 or 5, the rule the guide states for the overall score. The range
// rule is the same as everywhere on AlmiDET: the rule is applied to each end. Null until both halves have evidence.

import { DET_MAX, DET_MIN, DET_STEP } from "@/lib/det/scale";
import type { Range, SubscoreEstimate, SubscoreKey } from "@/lib/det/types";

export type IntegratedKey = "LIT" | "COM" | "CON" | "PRO";

export const INTEGRATED: readonly { key: IntegratedKey; label: string; of: readonly [SubscoreKey, SubscoreKey]; meaning: string }[] = [
  { key: "LIT", label: "Literacy", of: ["reading", "writing"], meaning: "Reading and Writing" },
  { key: "COM", label: "Comprehension", of: ["reading", "listening"], meaning: "Reading and Listening" },
  { key: "CON", label: "Conversation", of: ["listening", "speaking"], meaning: "Listening and Speaking" },
  { key: "PRO", label: "Production", of: ["speaking", "writing"], meaning: "Speaking and Writing" },
];

const up = (n: number) => Math.min(DET_MAX, Math.max(DET_MIN, Math.ceil(n / DET_STEP - 1e-9) * DET_STEP));

export function integratedRange(e: SubscoreEstimate, of: readonly [SubscoreKey, SubscoreKey]): Range | null {
  const a = e[of[0]];
  const b = e[of[1]];
  if (!a || !b) return null;
  return [up((a[0] + b[0]) / 2), up((a[1] + b[1]) / 2)] as const;
}
