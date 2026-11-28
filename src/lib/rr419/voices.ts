/**
 * RR-419 (DET-11) · which free Edge voice speaks which clip. No paid voice, ever.
 *
 *   Interactive Listening: the other speaker in a voice that matches them (by name, title or pronoun in the item), the taker's side in
 *   a voice of the other gender, so every conversation has TWO different voices.
 *   Everything else (Listen and Type, Interactive Speaking, Listen, Then Speak): one voice per item, spread across the pool.
 *
 * Deterministic: the same item always gets the same voice.
 */
import { hash32 } from "./hash";

export type VoiceRole = "other" | "taker";

/** The committed clips are served by the app itself (public/audio/rr419/...). */
export const AUDIO_ROOT_URL = "/audio/rr419";

export const FEMALE = ["en-US-JennyNeural", "en-US-AriaNeural", "en-US-EmmaNeural", "en-US-AvaNeural", "en-US-MichelleNeural"] as const;
export const MALE = ["en-US-GuyNeural", "en-US-AndrewNeural", "en-US-BrianNeural", "en-US-ChristopherNeural", "en-US-EricNeural"] as const;
export const ALL_VOICES = [...FEMALE, ...MALE] as const;
export const isFemale = (v: string) => (FEMALE as readonly string[]).includes(v);

/**
 * The other speaker's gender, for every Interactive Listening speaker in the bank. Taken from the item's own words where it says
 * (Mr./Ms., he/she/his/her in the reference); otherwise a choice that nothing in the item contradicts. The taker's side is always the
 * other gender, which also fits every pronoun the items use for the taker (Jordan "he", Omar's classmate "she", Priyanka).
 */
export const SPEAKER_GENDER: Record<string, "F" | "M"> = {
  Leo: "M",
  "the librarian": "F",
  "Professor Reed": "M",
  Dana: "F",
  "the receptionist": "F",
  Chris: "M",
  Nadia: "F",
  "Dr. Lin": "F",
  "Mr. Bello": "M",
  "Ms. Okafor": "F",
  Maya: "F",
  Priya: "F",
  Jamie: "F",
  Omar: "M",
  Tom: "M",
  Nina: "F",
  "Professor Hughes": "M",
  "Dr. Patel": "F",
  "Professor Garcia": "M",
};

type Item = { id: string; taskType: string; payload: unknown };

export function voiceFor(item: Item, role: VoiceRole): string {
  const h = hash32(item.id);
  if (item.taskType === "INTERACTIVE_LISTENING") {
    const name = (item.payload as { scenario?: { speakerName?: string } }).scenario?.speakerName ?? "";
    const g = SPEAKER_GENDER[name];
    if (!g) throw new Error(`no voice gender for Interactive Listening speaker "${name}" (${item.id}): add it to SPEAKER_GENDER`);
    const speakerPool = g === "F" ? FEMALE : MALE;
    const takerPool = g === "F" ? MALE : FEMALE;
    const pool = role === "other" ? speakerPool : takerPool;
    return pool[(role === "other" ? h : h >>> 3) % pool.length];
  }
  return ALL_VOICES[h % ALL_VOICES.length];
}
