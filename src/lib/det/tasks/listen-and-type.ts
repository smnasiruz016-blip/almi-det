// LISTEN AND TYPE (Listening, deterministic).
//
// The user hears a short sentence (a pre-rendered clip — the text never reaches the
// client) and types what they heard. RR-419 (DET-05): spelling and punctuation
// COUNT; the score is how close the typed sentence is to the one heard (see
// closeness() below). All sentences are original to AlmiDET — never copied from Duolingo.

import { z } from "zod";
import type { ListenAndTypePayload, ListenAndTypeResponse } from "@/lib/det/types";

export const listenAndTypePayloadSchema = z.object({
  sentence: z.string().min(1),
  // What the TTS voice speaks. Defaults to `sentence` when omitted.
  audioScript: z.string().optional(),
});

export const listenAndTypeResponseSchema = z.object({
  typed: z.string(),
});

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

// Longest common subsequence of EXACT words (the review's "words right, in order").
function exactLcs(expected: string[], got: string[]): number {
  const m = expected.length;
  const n = got.length;
  const dp = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = expected[i - 1] === got[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp[m][n];
}

export type ListenAndTypeDetail = {
  sentence: string;
  typed: string;
  /** Words typed exactly right, in order (for the review screen). */
  matched: number;
  total: number;
  /** RR-419: how close the typed sentence is to the one heard, 0-100, letters AND punctuation counted. */
  closeness?: number;
};

/**
 * RR-419 (DET-05) · the official rule: the closer the typed sentence is to the one heard, the higher the score, and spelling and
 * punctuation count. So the comparison is over CHARACTERS (letters, spaces and punctuation): closeness = 1 − edits / longer length.
 * Only these do not count: upper/lower case, runs of spaces, and curly versus straight quotes (the same key on a phone).
 */
export function normalizeTyped(s: string): string {
  return s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim().toLowerCase();
}

export function closeness(expected: string, typed: string): number {
  const a = normalizeTyped(expected), b = normalizeTyped(typed);
  if (!a.length) return 0;
  if (!b.length) return 0;
  return Math.max(0, 1 - levenshtein(a, b) / Math.max(a.length, b.length));
}

const exactWords = (s: string) => normalizeTyped(s).split(" ").filter(Boolean);

export function scoreListenAndType(
  payload: ListenAndTypePayload,
  response: ListenAndTypeResponse,
): {
  pointsEarned: number;
  pointsMax: number;
  fraction: number;
  detail: ListenAndTypeDetail;
} {
  // the review's word count: exact words in order (no typo allowance any more: spelling counts)
  const expected = exactWords(payload.sentence);
  const got = exactWords(response.typed);
  const matched = exactLcs(expected, got);
  const total = expected.length;
  const c = closeness(payload.sentence, response.typed);
  const pointsEarned = Math.round(c * 100);
  return {
    pointsEarned,
    pointsMax: 100,
    fraction: pointsEarned / 100,
    detail: { sentence: payload.sentence, typed: response.typed, matched, total, closeness: pointsEarned },
  };
}
