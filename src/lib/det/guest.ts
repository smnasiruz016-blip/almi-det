// RR-476 · free objective practice with NO ACCOUNT (the owner's rule: src/lib/det/always-free.ts).
//
// A visitor's one open item lives in a cookie of this browser, not in the database: nothing about a visitor is stored on our side. The
// cookie holds the item's id, when it was opened, the answers given so far and, once sent, the points. It is httpOnly, so the page's own
// scripts cannot read it. A visitor who decodes it by hand could see a word already shown to them marked real or not; nothing is at
// stake in that: no score is kept and nothing is paid for.
//
// The task itself is exactly the signed-in one: the same items, the same projection (no key in the browser), the same stage drivers, the
// same clock and the same marking. Only the place the attempt is kept differs. No AI is ever called for a visitor.

import { randomUUID } from "node:crypto";
import { deflateRawSync, inflateRawSync } from "node:zlib";
import { cookies } from "next/headers";
import { z } from "zod";
import type { DetItem, DetTaskType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { DET_HANDLERS } from "@/lib/det/registry";
import { ALWAYS_FREE_TYPES, isAlwaysFree } from "@/lib/det/always-free";
import { learnerOrderKey } from "@/lib/det/picker";
import { variantOf } from "@/lib/det/variants";
import { practiceDeadline } from "@/lib/det/practice-clock";

export const GUEST_PREFIX = "guest-";
export const isGuestAttempt = (attemptId: string): boolean => attemptId.startsWith(GUEST_PREFIX);

const COOKIE = "almidet_free";
/** A browser keeps at most 4 KB per cookie. */
const MAX_COOKIE = 3_800;
const DAYS = 30;

const stateSchema = z.object({
  g: z.string().min(1).max(60),
  n: z.record(z.string(), z.number().int().nonnegative()).default({}),
  cur: z
    .object({
      id: z.string(),
      taskType: z.enum(ALWAYS_FREE_TYPES as unknown as [string, ...string[]]),
      itemId: z.string(),
      startedAt: z.number(),
      response: z.unknown(),
      done: z.object({ earned: z.number(), max: z.number(), feedback: z.unknown(), at: z.number() }).optional(),
    })
    .nullable()
    .default(null),
});
type State = z.infer<typeof stateSchema>;
export type GuestAttempt = NonNullable<State["cur"]> & { taskType: DetTaskType };

async function read(): Promise<State | null> {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  try {
    const s = stateSchema.safeParse(JSON.parse(inflateRawSync(Buffer.from(raw, "base64url"), { maxOutputLength: 64_000 }).toString("utf8")));
    return s.success ? s.data : null;
  } catch {
    return null;
  }
}

/** Only from a route handler or a server action. False = the answer is too long for a cookie; nothing was changed. */
async function write(s: State): Promise<boolean> {
  const v = deflateRawSync(Buffer.from(JSON.stringify(s)), { level: 9 }).toString("base64url");
  if (v.length > MAX_COOKIE) return false;
  (await cookies()).set(COOKIE, v, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: DAYS * 86_400, path: "/" });
  return true;
}

/** The visitor's open (or just finished) item of this task, with the item itself. */
export async function guestAttempt(where: { id?: string; taskType?: DetTaskType }): Promise<{ attempt: GuestAttempt; item: DetItem } | null> {
  const cur = (await read())?.cur;
  if (!cur || (where.id && cur.id !== where.id) || (where.taskType && cur.taskType !== where.taskType)) return null;
  const item = await prisma.detItem.findFirst({ where: { id: cur.itemId, taskType: cur.taskType as DetTaskType, active: true } });
  return item ? { attempt: cur as GuestAttempt, item } : null;
}

/** Open the visitor's next item of a free task: a fixed order of their own through the whole bank, so nothing repeats until all was seen. */
export async function startGuest(taskType: DetTaskType): Promise<boolean> {
  if (!isAlwaysFree(taskType)) return false;
  const s = (await read()) ?? { g: randomUUID(), n: {}, cur: null };
  const items = await prisma.detItem.findMany({ where: { taskType, active: true }, select: { id: true } });
  if (items.length === 0) return false;
  const order = items.map((i) => i.id).sort((a, b) => learnerOrderKey(s.g, a) - learnerOrderKey(s.g, b) || (a < b ? -1 : 1));
  const n = s.n[taskType] ?? 0;
  return write({
    g: s.g,
    n: { ...s.n, [taskType]: n + 1 },
    cur: { id: `${GUEST_PREFIX}${randomUUID()}`, taskType, itemId: order[n % order.length], startedAt: Date.now(), response: {} },
  });
}

/** Keep the visitor's progress. Refused when the open item is no longer the one the caller worked on (a second tab). */
export async function saveGuest(id: string, change: Partial<Pick<GuestAttempt, "response" | "startedAt" | "done">>): Promise<"ok" | "gone" | "too-long"> {
  const s = await read();
  if (!s?.cur || s.cur.id !== id) return "gone";
  return (await write({ ...s, cur: { ...s.cur, ...change } })) ? "ok" : "too-long";
}

/** Mark a visitor's item: the keyed parts only, never an AI call. */
export async function submitGuest(attemptId: string, incoming: unknown): Promise<{ status: number; body: Record<string, unknown> }> {
  const g = await guestAttempt({ id: attemptId });
  if (!g) return { status: 404, body: { ok: false, error: "This item is no longer open. Start it again." } };
  if (g.attempt.done) return { status: 200, body: { ok: true, alreadyScored: true } };
  const handler = DET_HANDLERS[g.attempt.taskType];
  if (!handler || !isAlwaysFree(g.attempt.taskType) || variantOf(g.item.payload)) return { status: 400, body: { ok: false, error: "This task needs an account." } };
  const response = handler.prepareResponse ? handler.prepareResponse({ stored: g.attempt.response, incoming }) : incoming;
  let run;
  try {
    run = await handler.run({ payload: g.item.payload, response, userId: "", ai: false });
  } catch {
    return { status: 400, body: { ok: false, error: "Could not score this answer. Try again." } };
  }
  const saved = await saveGuest(attemptId, { response, done: { earned: run.pointsEarned, max: run.pointsMax, feedback: run.feedback ?? null, at: Date.now() } });
  if (saved === "too-long") return { status: 413, body: { ok: false, error: "This answer is too long to keep without an account. Make it shorter, or create a free account." } };
  if (saved === "gone") return { status: 409, body: { ok: false, error: "This item is no longer open. Start it again." } };
  return { status: 200, body: { ok: true } };
}

/** "Try again" / "Start this item again" for a visitor: only once the time is over. */
export async function restartGuest(attemptId: string, change: (stored: unknown, now: number) => { response?: unknown; startedAt?: number }): Promise<boolean> {
  const g = await guestAttempt({ id: attemptId });
  if (!g || g.attempt.done) return false;
  const now = Date.now();
  const deadline = practiceDeadline(g.attempt.taskType, g.attempt.startedAt, g.attempt.response, g.item.payload);
  if (deadline === null || now < deadline - 3_000) return false;
  return (await saveGuest(attemptId, change(g.attempt.response, now))) === "ok";
}
