/**
 * RR-419 (DET-11) · the listen check's judgement. Offline faster-whisper wrote down what each clip actually SAYS
 * (scripts/rr419/transcripts.json); this compares it with the text the clip was meant to say. A clip passes when the transcript
 * contains at least LISTEN_MIN_RECALL of the script's words, in order. Pure, so the offline test can re-run it.
 *
 * Numbers are compared as words ("seven" = "7"), and case, punctuation and contractions do not count: the transcriber writes "7:30"
 * where a script says "seven thirty". Everything else must be heard.
 */
export const LISTEN_MIN_RECALL = 0.85;

const NUM: Record<string, string> = {
  zero: "0", one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9", ten: "10",
  eleven: "11", twelve: "12", thirteen: "13", fourteen: "14", fifteen: "15", sixteen: "16", seventeen: "17", eighteen: "18",
  nineteen: "19", twenty: "20", thirty: "30", forty: "40", fifty: "50", sixty: "60", seventy: "70", eighty: "80", ninety: "90",
  hundred: "100", first: "1st", second: "2nd", third: "3rd",
};

export function listenWords(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/(\d)[:.,](\d)/g, "$1 $2")
    .replace(/'(s|re|ll|ve|d|m|t)\b/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => NUM[w] ?? w);
}

function lcs(a: string[], b: string[]): number {
  const dp = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  return dp[a.length][b.length];
}

export function judgeClip(script: string, heard: string): { ok: boolean; recall: number } {
  const want = listenWords(script);
  const got = listenWords(heard);
  if (!want.length) return { ok: false, recall: 0 };
  const recall = lcs(want, got) / want.length;
  return { ok: recall >= LISTEN_MIN_RECALL, recall: Math.round(recall * 1000) / 1000 };
}
