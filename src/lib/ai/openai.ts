// OpenAI helpers via fetch (no SDK dependency): Whisper transcription for the
// speaking tasks, recorded in the AICostLedger. RR-419 (DET-11): there is NO
// text-to-speech here any more; every clip is a pre-rendered free Edge voice.

import { computeTranscriptionCostCents } from "@/lib/ai/cost";
import { recordTranscriptionCost } from "@/lib/ai/anthropic-client";

const OPENAI_BASE = "https://api.openai.com/v1";

function getKey(): string {
  const k = process.env.OPENAI_API_KEY;
  if (!k || k.length < 20 || k === "TODO_FOUNDER_PROVIDES") {
    throw new Error("OPENAI_API_KEY missing or invalid — set a real key in Vercel env");
  }
  return k;
}

/** Transcribe a recorded audio clip with Whisper. */
export async function transcribeAudio(args: {
  file: Blob;
  filename: string;
  durationSeconds: number;
  userId: string | null;
  /**
   * AICostLedger label for this call. Defaults to the photo task, which was the
   * only caller when this was written.
   *
   * PARAMETERISED because Read Aloud transcribes too, and every speaking type
   * added after it will. Leaving the label hardcoded would make the ledger say
   * "speak-about-photo" for a Read Aloud call, and a per-feature reconciliation
   * would be reading a number that is not about the thing it names — the same
   * accounting defect already fixed once in the TTS generator.
   */
  feature?: string;
}): Promise<string> {
  const feature = args.feature ?? "speak-about-photo.transcribe";
  const form = new FormData();
  form.append("file", args.file, args.filename);
  form.append("model", "whisper-1");

  let res: Response;
  try {
    res = await fetch(`${OPENAI_BASE}/audio/transcriptions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${getKey()}` },
      body: form,
    });
  } catch (err) {
    await recordTranscriptionCost({
      userId: args.userId,
      feature,
      model: "whisper-1",
      durationSeconds: args.durationSeconds,
      success: false,
      errorMessage: err instanceof Error ? err.message : String(err),
    });
    throw err;
  }
  if (!res.ok) {
    await recordTranscriptionCost({
      userId: args.userId,
      feature,
      model: "whisper-1",
      durationSeconds: args.durationSeconds,
      success: false,
      errorMessage: `Whisper HTTP ${res.status}`,
    });
    throw new Error(`Transcription request failed: ${res.status}`);
  }
  await recordTranscriptionCost({
    userId: args.userId,
    feature,
    model: "whisper-1",
    durationSeconds: args.durationSeconds,
    success: true,
  });
  const data = (await res.json()) as { text?: string };
  return data.text ?? "";
}

// computeTranscriptionCostCents is re-exported for callers that need the raw
// figure without recording (none yet, but keeps the cost module discoverable).
export { computeTranscriptionCostCents };
