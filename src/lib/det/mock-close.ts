// RR-460 · closing a mock section on the server (the mock countdown standard).
//
//   "timeup"   the section clock reached zero while the learner was on the page. The composers have already sent what the learner
//              had (useMockTimeUp); whatever the server holds for the step is scored, and the mock moves on to the next section.
//   "submit"   the time ran out while the learner was away and they chose "Submit what I had": the same, but only after the deadline.
//   "restart"  the time ran out while away and they chose "Start this section again": the step starts over (same item, nothing kept,
//              a fresh deadline).
//
// "What the server holds" is the step's stored response: staged tasks (Read and Select, Interactive Reading, Interactive Listening,
// Interactive Writing) record each answer as it is given; single-shot tasks hold nothing until they are sent. Nothing gradable →
// a zero step marked { noAnswer: true }, which shows no review and no model answers. An AI rating is only ever asked for a learner
// with paid access (the mock is paid only) and above the real-words floor (src/lib/det/words.ts, enforced inside the handlers).

import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { DET_HANDLERS, DET_TASKS, type TaskRunResult } from "@/lib/det/registry";
import { fractionToRange } from "@/lib/det/scale";
import { subscoreEstimateFromSkill } from "@/lib/det/subscores";
import { advanceSession } from "@/lib/det/session";
import { mockCloseAllowed, mockSectionState, type MockCloseAction } from "@/lib/det/mock-clock";
import { belowAiFloor, type NoAnswerFeedback } from "@/lib/det/words";

export type MockCloseResult = { ok: true } | { ok: false; status: number; error: string };

/** Score what the server holds for a step, without the learner's browser. Null = nothing gradable. */
export async function scoreStored(args: {
  taskType: keyof typeof DET_HANDLERS;
  payload: unknown;
  stored: unknown;
  userId: string;
  paid: boolean;
}): Promise<TaskRunResult | null> {
  const handler = DET_HANDLERS[args.taskType];
  if (!handler) return null;
  const response = handler.prepareResponse ? handler.prepareResponse({ stored: args.stored, incoming: {} }) : args.stored;
  if (handler.mode === "AI" && !args.paid) {
    // No AI for a learner without paid access: only a response under the floor (which the handler rates without AI) is scored.
    const text = handler.aiFloorText?.(response);
    if (text === undefined || !belowAiFloor(text)) return null;
  }
  try {
    return await handler.run({ payload: args.payload, response, userId: args.userId });
  } catch {
    return null; // nothing gradable was stored (e.g. a single-shot task that was never sent)
  }
}

export async function closeMockSection(args: {
  userId: string;
  attemptId: string;
  action: MockCloseAction;
  paid: boolean;
  now?: number;
}): Promise<MockCloseResult> {
  const now = args.now ?? Date.now();
  const attempt = await prisma.detAttempt.findFirst({
    where: { id: args.attemptId, userId: args.userId },
    include: { item: true, session: true },
  });
  if (!attempt || !attempt.session || attempt.session.mode !== "MOCK") return { ok: false, status: 404, error: "Not found" };
  const session = attempt.session;
  if (session.status !== "IN_PROGRESS" || attempt.sessionStep !== session.currentStep) {
    return { ok: true }; // already moved on (a second tab, or the clock and the learner at the same moment)
  }
  const state = mockSectionState(attempt.startedAt, attempt.taskType, now);
  if (!mockCloseAllowed(args.action, state, now)) {
    return { ok: false, status: 409, error: args.action === "timeup" ? "This section's time is not up." : "This section's time has not run out." };
  }

  if (args.action === "restart") {
    if (attempt.status === "SCORED") return { ok: true };
    await prisma.detAttempt.update({
      where: { id: attempt.id },
      data: { response: {} as Prisma.InputJsonValue, startedAt: new Date(now), timeSpentSeconds: 0 },
    });
    return { ok: true };
  }

  if (attempt.status !== "SCORED") {
    const run = await scoreStored({
      taskType: attempt.taskType,
      payload: attempt.item.payload,
      stored: attempt.response,
      userId: args.userId,
      paid: args.paid,
    });
    const def = DET_TASKS[attempt.taskType];
    const noAnswer: NoAnswerFeedback = { noAnswer: true, reason: args.action === "timeup" ? "TIME_UP" : "TIME_UP_AWAY" };
    const r: TaskRunResult = run ?? { pointsEarned: 0, pointsMax: 1, fraction: 0, feedback: noAnswer };
    // Only an IN_PROGRESS row is closed here: a submit that landed a moment earlier is never overwritten.
    await prisma.detAttempt.updateMany({
      where: { id: attempt.id, status: "IN_PROGRESS" },
      data: {
        status: "SCORED",
        pointsEarned: r.pointsEarned,
        pointsMax: r.pointsMax,
        subscoreEstimate: subscoreEstimateFromSkill(def.skill, fractionToRange(r.fraction)) as unknown as Prisma.InputJsonValue,
        feedback: (r.feedback ?? Prisma.JsonNull) as Prisma.InputJsonValue,
        aiModel: r.telemetry?.aiModel ?? null,
        costCents: r.telemetry?.costCents ?? null,
        latencyMs: r.telemetry?.latencyMs ?? null,
        submittedAt: new Date(now),
        timeSpentSeconds: Math.max(0, Math.round((now - attempt.startedAt.getTime()) / 1000)),
      },
    });
  }
  await advanceSession(session.id, args.userId);
  return { ok: true };
}

/** RR-460: is a learner's own submit for this attempt too late? (A mock step whose deadline passed while the learner was away is
 *  never submitted silently: only the explicit "Submit what I had" may close it.) Practice outside the mock is never refused. */
export async function mockSubmitRefusal(attempt: { sessionId: string | null; startedAt: Date; taskType: Parameters<typeof mockSectionState>[1] }, now = Date.now()): Promise<string | null> {
  if (!attempt.sessionId) return null;
  const session = await prisma.detSession.findUnique({ where: { id: attempt.sessionId }, select: { mode: true } });
  if (session?.mode !== "MOCK") return null;
  return mockSubmitTooLate(mockSectionState(attempt.startedAt, attempt.taskType, now), now) ? MOCK_AWAY_LINE : null;
}

export const MOCK_AWAY_LINE = "Time ran out for this section while you were away";

/** A learner's own post may still land this long after the deadline (the time-up sends what they had at zero). */
export const MOCK_LATE_TOLERANCE_MS = 10_000;

export function mockSubmitTooLate(state: { deadline: number }, now: number): boolean {
  return now > state.deadline + MOCK_LATE_TOLERANCE_MS;
}
