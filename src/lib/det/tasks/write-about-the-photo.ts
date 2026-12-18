// WRITE ABOUT THE PHOTO (Writing, AI).
//
// The test-taker writes at least ~50 words describing a photo. An AI rater
// (Claude Sonnet) returns qualitative TRAIT levels + honest, constructive
// notes. We convert the trait read into conservative practice points and a
// 10–160 skill range — never a DET score, never an inflated one.
//
// Honesty + IP doctrine, enforced in the system prompt below:
//   - All prompts/photos are original to AlmiDET; we never reproduce Duolingo
//     material.
//   - The output is a practice estimate, not an official DET result.
//   - Score honestly; if it's limited, say so constructively.
//
// Structured output: we ask for a JSON object and validate it with Zod AFTER
// parsing (the Anthropic structured-output endpoint rejects min/max/items
// constraints, so we keep the request plain and enforce shape in code).

import { z } from "zod";
import { getAnthropicClient, recordCost } from "@/lib/ai/anthropic-client";
import { MODELS } from "@/lib/ai/models";
import { countWords } from "@/lib/det/words";
import { RATER_CRITERIA_LINES } from "@/lib/det/criteria";
import type {
  WriteAboutPhotoPayload,
  WriteAboutPhotoResponse,
} from "@/lib/det/types";

const TRAIT = z.enum(["strong", "adequate", "limited"]);

export const writeAboutPhotoPayloadSchema = z.object({
  imageUrl: z.string(),
  // SERVER-ONLY. The rater judges the response against this description, which
  // makes it an answer key in prose form. It used to be sent to the browser as
  // the <img alt>, so a taker could copy the exact text they were scored on.
  // client-payload.ts now withholds it; the composer's alt is the item title.
  imageAlt: z.string().min(1),
  minWords: z.number().int().nonnegative(),
});

export const writeAboutPhotoResponseSchema = z.object({
  text: z.string(),
});

// The trait vocabulary, its numeric read, and the JSON extractor are EXPORTED
// because Interactive Listening's Part C rates a summary on the same three
// traits and the same honesty rules. Sharing them here means a change to the
// trait set cannot apply to one rater and silently miss the other.
// RR-419 (DET-10): the official writing criteria (src/lib/det/criteria.ts), shared with Interactive Listening's summary.
const feedbackSchema = z.object({
  content: TRAIT,
  discourseCoherence: TRAIT,
  grammar: TRAIT,
  lexis: TRAIT,
  strengths: z.array(z.string()),
  improvements: z.array(z.string()),
  overallComment: z.string(),
});

export type WriteAboutPhotoFeedback = z.infer<typeof feedbackSchema>;

/** Shared with Interactive Listening's Part C — same traits, same scale. */
export const traitFeedbackSchema = feedbackSchema;
export type TraitFeedback = WriteAboutPhotoFeedback;

export type AiScore = {
  pointsEarned: number;
  pointsMax: number;
  fraction: number;
  feedback: WriteAboutPhotoFeedback;
  telemetry: { aiModel: string; costCents: number; latencyMs: number };
};

const POINTS_MAX = 12;
/** Internal only (see the fraction below): never shown as a minimum. */
export const WATP_SHORT_ANSWER_WORDS = 15;

const SYSTEM = `You are an honest writing coach for AlmiDET, a Duolingo English Test (DET) practice tool.

You rate a short "Write About the Photo" practice response (one minute of writing) against the official DET writing criteria: content, discourse coherence, grammar and lexis. Rules:
- All content here is original to AlmiDET. Never reference or reproduce real Duolingo test material.
- This is a PRACTICE ESTIMATE, not an official DET result. Never state a DET score or number, and never promise a score.
- Be honest and constructive. If the writing is limited, say so plainly but kindly. Do not inflate.
- Banned words: "weak", "poor", "wrong", "failed". Prefer "improvement opportunity".
- Judge only what was written; do not invent details about the photo beyond the provided description.

Return ONLY a JSON object, no prose around it, with exactly these keys:
{
  ${RATER_CRITERIA_LINES.content}
  ${RATER_CRITERIA_LINES.discourseCoherence}
  ${RATER_CRITERIA_LINES.grammar}
  ${RATER_CRITERIA_LINES.lexis}
  "strengths": string[],        // 1-3 short, specific
  "improvements": string[],     // 1-3 short, specific, actionable
  "overallComment": string      // one or two honest sentences
}`;

export const LEVEL_VALUE: Record<z.infer<typeof TRAIT>, number> = {
  strong: 1.0,
  adequate: 0.6,
  limited: 0.3,
};

export function extractJson(text: string): unknown {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("No JSON object found in model output");
  }
  return JSON.parse(text.slice(start, end + 1));
}

export async function evaluateWriteAboutPhoto(args: {
  payload: WriteAboutPhotoPayload;
  response: WriteAboutPhotoResponse;
  userId: string;
}): Promise<AiScore> {
  const { payload, response, userId } = args;
  const text = response.text.trim();
  const wordCount = countWords(text); // RR-460: a word must contain a letter or a digit

  const userMessage = `PHOTO (description, original to AlmiDET): ${payload.imageAlt}
TASK: Describe the photo. The candidate had one minute to write.
WORD COUNT: ${wordCount}

CANDIDATE RESPONSE:
"""
${text || "(empty)"}
"""

Rate it per the rules and return the JSON object.`;

  const client = getAnthropicClient();
  const startedAt = Date.now();
  let feedback: WriteAboutPhotoFeedback;
  let usage = {
    inputTokens: 0,
    outputTokens: 0,
    cacheReadTokens: 0,
    cacheWriteTokens: 0,
  };

  try {
    const res = await client.messages.create({
      model: MODELS.SONNET,
      max_tokens: 600,
      system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: userMessage }],
    });
    usage = {
      inputTokens: res.usage.input_tokens ?? 0,
      outputTokens: res.usage.output_tokens ?? 0,
      cacheReadTokens: res.usage.cache_read_input_tokens ?? 0,
      cacheWriteTokens: res.usage.cache_creation_input_tokens ?? 0,
    };
    const raw = res.content
      .map((b) => (b.type === "text" ? b.text : ""))
      .join("");
    feedback = feedbackSchema.parse(extractJson(raw));
  } catch (err) {
    await recordCost({
      userId,
      feature: "write-about-photo.evaluate",
      model: MODELS.SONNET,
      usage,
      success: false,
      errorMessage: err instanceof Error ? err.message : String(err),
    });
    throw err;
  }

  const costCents = await recordCost({
    userId,
    feature: "write-about-photo.evaluate",
    model: MODELS.SONNET,
    usage,
    success: true,
  });

  // Trait read → conservative fraction, with an honest under-length penalty.
  let fraction =
    (LEVEL_VALUE[feedback.content] +
      LEVEL_VALUE[feedback.discourseCoherence] +
      LEVEL_VALUE[feedback.grammar] +
      LEVEL_VALUE[feedback.lexis]) /
    4;
  // RR-419 (DET-16): the official task sets a time (1 minute), not a word count, so no word minimum is shown to the learner. A response
  // this short is still a real limitation of the answer; the floor is internal and never presented as a rule of the test.
  if (wordCount < WATP_SHORT_ANSWER_WORDS) {
    fraction *= 0.5;
  }

  const pointsEarned = Math.round(fraction * POINTS_MAX);
  return {
    pointsEarned,
    pointsMax: POINTS_MAX,
    fraction,
    feedback,
    telemetry: {
      aiModel: MODELS.SONNET,
      costCents,
      latencyMs: Date.now() - startedAt,
    },
  };
}
