/**
 * RR-419 (DET-16, DET-12, DET-05) · the instruction ("prompt") and coaching line ("guidanceNote") every item of a task type carries.
 * Written in AlmiDET's own words from the facts of the DET Question Guide (2026): times, counts and rules only, no sentence copied.
 * No unofficial word minimum appears anywhere.
 *
 * The Listen and Type guidance line is beta-g's (DET_RR419_content.json, listenAndType.guidanceFix), used verbatim.
 */

export const EXTRA_PRACTICE_NOTE = "Extra practice: this task is not part of the 2026 test, and it never appears in an AlmiDET full test.";

const LAT_GUIDANCE = "Spelling and punctuation count: the closer the typed sentence is to the one you heard, the higher the score.";

const TEXT: Record<string, { prompt: string; guidanceNote: string }> = {
  READ_AND_SELECT: {
    prompt: "Is this a real English word? Choose Yes or No. Each word stays on screen for 5 seconds.",
    guidanceNote: "The words come one at a time and the next one follows your answer. No answer in 5 seconds counts as wrong. The invented words are built to look real, so say Yes only to words you have actually met.",
  },
  FILL_IN_THE_BLANKS: {
    prompt: "One word in this sentence is unfinished: its second half is missing. Type the missing letters. You have 20 seconds.",
    guidanceNote: "Let the rest of the sentence tell you the word: its meaning, its grammar, or a phrase it belongs to. Only an exact spelling counts.",
  },
  READ_AND_COMPLETE: {
    prompt: "Some words in this paragraph are unfinished: the second half of each is missing. Type the missing letters. You have 3 minutes.",
    guidanceNote: "Read the whole paragraph before you type. Each word is marked on its own and must be spelled exactly. Do the words you are sure of first.",
  },
  LISTEN_AND_TYPE: {
    prompt: "Listen to the sentence and type exactly what you hear. You can play it up to three times, and you have 1 minute.",
    guidanceNote: LAT_GUIDANCE,
  },
  INTERACTIVE_READING: {
    prompt: "Read one passage and answer six questions about it. The questions come one at a time, in a fixed order.",
    guidanceNote: "Each question shows you more of the passage, so use what you learn in one to help with the next. The clock covers all six questions: keep moving.",
  },
  INTERACTIVE_LISTENING: {
    prompt: "Listen to a short situation and complete three sentences about it. Then take part in the conversation, and finally summarize it in writing.",
    guidanceNote: "Replay the situation as often as you like; each line of the conversation plays once. In the sentences the idea counts, not the spelling. You have 6 minutes 30 seconds for the first two parts and 75 seconds for the summary.",
  },
  WRITE_ABOUT_THE_PHOTO: {
    prompt: "Describe the photo in writing. You have 1 minute.",
    guidanceNote: "Go further than naming what you see: say what is happening and add detail, in full sentences with careful punctuation.",
  },
  INTERACTIVE_WRITING: {
    prompt: "Plan for 30 seconds, answer the first question in 5 minutes, then answer a second question on the same topic in 3 minutes.",
    guidanceNote: "The second question asks about an idea you did not write about in your first answer. Both answers are marked together, on content, discourse coherence, grammar and lexis.",
  },
  WRITING_SAMPLE: {
    prompt: "Read the question and plan for up to 30 seconds, then write your answer in 5 minutes.",
    guidanceNote: "Choose one clear line and develop it with examples. In the real test this answer is scored and also shared with the schools you send your results to, so leave a moment to check it.",
  },
  SPEAK_ABOUT_THE_PHOTO: {
    prompt: "Look at the photo for 20 seconds, then describe it aloud for up to 90 seconds.",
    guidanceNote: "Describe it as if to someone who cannot see it: who or what is there, what is happening, and the details. If a word escapes you, describe the thing in other words.",
  },
  READ_THEN_SPEAK: {
    prompt: "Read the question and plan for 20 seconds, then answer it aloud for up to 90 seconds. The points under the question help you organize your answer.",
    guidanceNote: "Cover each point with a detail or an example. We rate a transcript of what you said, not your accent.",
  },
  SPEAKING_SAMPLE: {
    prompt: "Read the question and plan for 30 seconds, then speak about it for up to 3 minutes.",
    guidanceNote: "Keep talking for as long as you have something relevant to say. In the real test this answer is scored and a video of it goes to the schools you send your results to.",
  },
  INTERACTIVE_SPEAKING: {
    prompt: "A short spoken conversation on two topics. You hear each question once, then you have 35 seconds to answer it aloud.",
    guidanceNote: "Answer the question you heard, then add a reason or an example. The later questions on each topic are harder or easier depending on how much you said in your first two answers.",
  },
  READ_ALOUD: {
    prompt: "Read the sentence aloud, clearly and at a natural pace.",
    guidanceNote: `${EXTRA_PRACTICE_NOTE} We check which words came through the recording; this is not a rating of your accent.`,
  },
  LISTEN_THEN_SPEAK: {
    prompt: "Listen to the question, then answer it aloud for up to 90 seconds.",
    guidanceNote: `${EXTRA_PRACTICE_NOTE} You hear the question once and there is no text: answer what was asked and develop one or two ideas.`,
  },
};

export function INSTRUCTIONS(taskType: string, _title = ""): { prompt: string; guidanceNote: string } {
  const t = TEXT[taskType];
  if (!t) throw new Error(`no RR-419 instruction text for ${taskType}`);
  return { ...t };
}
