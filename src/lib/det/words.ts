// RR-460 · the one word rule for every AlmiDET counter and for the AI floor (the Goethe #38 / almi-danish #22 rule).
//
// A word is a whitespace-separated piece that contains a letter or a digit. Before RR-460 every counter split on spaces, so a lone
// dash or a row of dots counted as words ("I like it - a lot ." showed 7 words for 5, and "- - - - -" showed 5 words for none).
//
// The AI floor: AI feedback (and the model answers that come with a result) needs at least MIN_AI_WORDS real words. It is
// AlmiDET's own floor for spending an AI rating, NOT an official DET word limit: the official writing tasks set a time, not a
// word count. Checked on the server (src/lib/det/registry.ts handlers + src/app/api/det/submit/route.ts) and on screen.

const IS_WORD = /[\p{L}\p{N}]/u;

/** The real words of a text: whitespace-separated pieces that contain a letter or a digit. */
export function realWords(text: string | null | undefined): string[] {
  return String(text ?? "").split(/\s+/).filter((t) => IS_WORD.test(t));
}

/** Words as a learner counts them. */
export function countWords(text: string | null | undefined): number {
  return realWords(text).length;
}

/** AlmiDET's floor for an AI rating (not an official DET limit). */
export const MIN_AI_WORDS = 5;

/** True when the text has too few real words for an AI rating. */
export function belowAiFloor(text: string | null | undefined): boolean {
  return countWords(text) < MIN_AI_WORDS;
}

/** The on-screen hint under a writing box while the floor is not reached. */
export const AI_FLOOR_HINT = `AI feedback starts at ${MIN_AI_WORDS} real words (AlmiDET's own floor, not a DET rule).`;

/** The feedback stored when a response was under the floor: no AI was called, so there is no rating and no model answers. */
export type TooShortFeedback = { tooShort: true; words: number; min: number };

export function tooShortFeedback(text: string): TooShortFeedback {
  return { tooShort: true, words: countWords(text), min: MIN_AI_WORDS };
}

/** The feedback stored when a mock section closed on time with nothing gradable saved. */
export type NoAnswerFeedback = { noAnswer: true; reason: "TIME_UP" | "TIME_UP_AWAY" };

/** RR-476 · Interactive Listening practiced without Pro: the keyed parts are scored, the summary is not rated by AI. */
export type SelfCheckFeedback = { selfCheck: true };
export const SELF_CHECK_FEEDBACK: SelfCheckFeedback = { selfCheck: true };
export function isSelfCheckFeedback(fb: unknown): fb is SelfCheckFeedback {
  return !!fb && typeof fb === "object" && (fb as { selfCheck?: unknown }).selfCheck === true;
}

export function isTooShortFeedback(fb: unknown): fb is TooShortFeedback {
  return !!fb && typeof fb === "object" && (fb as { tooShort?: unknown }).tooShort === true;
}

export function isNoAnswerFeedback(fb: unknown): fb is NoAnswerFeedback {
  return !!fb && typeof fb === "object" && (fb as { noAnswer?: unknown }).noAnswer === true;
}

/** No AI rating was given for this attempt (too short, or closed with nothing saved): no model answers either. */
export function hadNoRating(fb: unknown): boolean {
  return isTooShortFeedback(fb) || isNoAnswerFeedback(fb);
}
