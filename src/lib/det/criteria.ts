// RR-419 (DET-10) · the ONE list of rating criteria, named as the DET Question Guide (2026) names them.
//
//   Writing tasks (Write About the Photo, Interactive Writing, Writing Sample, and Interactive Listening's summary):
//     Content · Discourse coherence · Grammar · Lexis
//   Speaking tasks add Fluency and Pronunciation.
//
// Every rater asks for these keys, every review screen labels them from here, and every rubric shown to a learner uses these names.
//
// PRONUNCIATION IS NAMED BUT NOT RATED. AlmiDET rates a transcript of what was said, never the sound of the voice, so it cannot honestly
// judge pronunciation. The criterion is listed (it is part of the official speaking criteria) with that sentence beside it, and no rater
// is ever asked for it. Fluency is read from the transcript only (pauses and pace are not in a transcript), and says so.
//
// Import-light: no AI, no database. The gates and the client components read it.

export type Criterion = { key: string; label: string; note?: string };

export const WRITING_CRITERIA: readonly Criterion[] = [
  { key: "content", label: "Content" },
  { key: "discourseCoherence", label: "Discourse coherence" },
  { key: "grammar", label: "Grammar" },
  { key: "lexis", label: "Lexis" },
] as const;

export const SPEAKING_CRITERIA: readonly Criterion[] = [
  { key: "content", label: "Content" },
  { key: "discourseCoherence", label: "Discourse coherence" },
  { key: "fluency", label: "Fluency", note: "read from the transcript of what you said" },
  { key: "grammar", label: "Grammar" },
  { key: "lexis", label: "Lexis" },
  { key: "pronunciation", label: "Pronunciation", note: "not rated: AlmiDET rates a transcript, not the sound of your voice" },
] as const;

/** The speaking criteria a rater is actually asked for (Pronunciation is never asked: see above). */
export const SPEAKING_RATED_KEYS = ["content", "discourseCoherence", "fluency", "grammar", "lexis"] as const;
export const WRITING_RATED_KEYS = ["content", "discourseCoherence", "grammar", "lexis"] as const;

/** The trait names a payload rubric carries (DetItem.payload.rubric.traits): the official names, in order. */
export const WRITING_TRAIT_NAMES = WRITING_CRITERIA.map((c) => c.label);
export const SPEAKING_TRAIT_NAMES = SPEAKING_CRITERIA.map((c) => c.label);

/**
 * Feedback written BEFORE RR-419 is stored with the old trait keys. It is the learner's own history, so it is shown as it was rated, under
 * the name it was rated with; it is never relabelled as an official criterion it was not rated on.
 */
export const LEGACY_TRAIT_LABEL: Record<string, string> = {
  taskResponse: "Task response",
  coherence: "Coherence and organization",
  vocabulary: "Vocabulary range",
  fluencyOnTopic: "Flow (from transcript)",
  taskRelevance: "Task relevance",
  rangeAndAccuracy: "Range and accuracy",
  clarity: "Clarity",
  contentRelevance: "Content relevance",
};

/** The rows a review shows for one stored feedback object: the official criteria that are present (plus Pronunciation's note for
 *  speaking), or, for an old attempt, its legacy traits under their own names. */
export function criteriaRows(fb: Record<string, unknown> | null | undefined, skill: "WRITING" | "SPEAKING"): { label: string; level: string | null; note?: string }[] {
  if (!fb) return [];
  const list = skill === "SPEAKING" ? SPEAKING_CRITERIA : WRITING_CRITERIA;
  const official = list.filter((c) => typeof fb[c.key] === "string");
  if (official.length) {
    return list
      .filter((c) => typeof fb[c.key] === "string" || c.key === "pronunciation")
      .map((c) => ({ label: c.label, level: typeof fb[c.key] === "string" ? (fb[c.key] as string) : null, note: c.note }));
  }
  return Object.keys(LEGACY_TRAIT_LABEL)
    .filter((k) => typeof fb[k] === "string")
    .map((k) => ({ label: LEGACY_TRAIT_LABEL[k], level: fb[k] as string }));
}

/** The criteria lines a rater's system prompt lists, with what each one means. One wording, every rater. */
export const RATER_CRITERIA_LINES = {
  content: '"content": "strong" | "adequate" | "limited",              // answers the task set, with relevant, developed ideas',
  discourseCoherence: '"discourseCoherence": "strong" | "adequate" | "limited",   // organization and clear links between ideas',
  fluency: '"fluency": "strong" | "adequate" | "limited",              // how smoothly the speech flows, AS FAR AS A TRANSCRIPT SHOWS IT (false starts, repairs, run-ons); never guess pace or accent',
  grammar: '"grammar": "strong" | "adequate" | "limited",              // accuracy and range of structures',
  lexis: '"lexis": "strong" | "adequate" | "limited",                // range and precision of vocabulary',
} as const;
