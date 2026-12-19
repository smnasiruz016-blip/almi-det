// POST /api/det/staged/advance — the stage gate for every task answered in
// locked steps.
//
// This route is the reason a submitted stage is actually locked rather than
// merely greyed out. It records the stage the taker just finished and returns
// ONLY what they are now entitled to; it refuses to re-open a stage that is
// already answered.
//
// TASK-AGNOSTIC. It looks the task type up in STAGE_DRIVERS and calls it — no
// branch on task type anywhere below. Interactive Listening and Interactive
// Writing share every line of this file; a third staged type adds a driver and
// nothing here.
//
// It does NOT score. Scoring is /api/det/submit, which runs once at the end,
// keeps the hasPaidAccess() gate on the AI rater, and reads the answers this
// route stored rather than trusting a final client post.

import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { stageDriverFor } from "@/lib/det/staged-drivers";
import { mergeStoredAnswers } from "@/lib/det/staged";
import { loadAudio, loadPool } from "@/lib/det/projection-context";
import { mockSubmitRefusal } from "@/lib/det/mock-close";
import { guestAttempt, isGuestAttempt, saveGuest } from "@/lib/det/guest";

export const runtime = "nodejs";

const envelopeSchema = z.object({
  attemptId: z.string().min(1),
  step: z.unknown(),
});

/** RR-476: the same step for a visitor without an account; the attempt is kept in this browser's cookie (src/lib/det/guest.ts). */
async function advanceGuest(attemptId: string, rawStep: unknown): Promise<NextResponse> {
  const g = await guestAttempt({ id: attemptId });
  if (!g) return NextResponse.json({ ok: false, error: "This item is no longer open. Start it again." }, { status: 404 });
  const driver = stageDriverFor(g.attempt.taskType);
  if (!driver) return NextResponse.json({ ok: false, error: "This task is not answered in stages." }, { status: 400 });
  if (g.attempt.done) return NextResponse.json({ ok: false, error: "This attempt has already been scored." }, { status: 409 });
  const step = driver.stepSchema.safeParse(rawStep);
  if (!step.success) return NextResponse.json({ ok: false, error: "Invalid step" }, { status: 400 });
  const [audio, pool] = await Promise.all([loadAudio(g.attempt.taskType, g.item.id), loadPool(g.attempt.taskType)]);
  const now = Date.now();
  const view = (stored: unknown) => driver.project(g.item.payload, { audio, stored, now });
  let result;
  try {
    result = driver.advance(g.item.payload, g.attempt.response, step.data, { now, pool, seed: g.attempt.id, startedAt: g.attempt.startedAt });
  } catch (err) {
    console.error("[det.staged.advance] driver threw (visitor):", err);
    return NextResponse.json({ ok: false, error: "Bad item" }, { status: 500 });
  }
  if (!result.ok) return NextResponse.json({ ok: false, error: result.error, view: view(g.attempt.response) }, { status: 409 });
  const stored = mergeStoredAnswers(g.attempt.response, result.patch, result.progress);
  const saved = await saveGuest(attemptId, { response: stored });
  if (saved !== "ok") {
    const error = saved === "too-long" ? "This answer is too long to keep without an account. Make it shorter, or create a free account." : "This item is no longer open. Start it again.";
    return NextResponse.json({ ok: false, error }, { status: saved === "too-long" ? 413 : 409 });
  }
  return NextResponse.json({ ok: true, view: view(stored) });
}

export async function POST(req: Request): Promise<NextResponse> {
  let envelope: z.infer<typeof envelopeSchema>;
  try {
    envelope = envelopeSchema.parse(await req.json());
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }

  if (isGuestAttempt(envelope.attemptId)) return advanceGuest(envelope.attemptId, envelope.step);

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Not authenticated" }, { status: 401 });
  }

  const attempt = await prisma.detAttempt.findFirst({
    where: { id: envelope.attemptId, userId: user.id },
    include: { item: true },
  });
  if (!attempt) {
    return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
  }

  const driver = stageDriverFor(attempt.taskType);
  if (!driver) {
    // Not a staged task — there is no stage to advance, and pretending otherwise
    // would write progress onto a response that nothing reads.
    return NextResponse.json(
      { ok: false, error: "This task is not answered in stages." },
      { status: 400 },
    );
  }
  if (attempt.status === "SCORED") {
    return NextResponse.json(
      { ok: false, error: "This attempt has already been scored." },
      { status: 409 },
    );
  }
  // RR-460: a mock section whose time ran out while the learner was away takes no more answers (only the explicit choice).
  const away = await mockSubmitRefusal(attempt);
  if (away) return NextResponse.json({ ok: false, error: `${away}.`, away: true }, { status: 409 });

  const parsedStep = driver.stepSchema.safeParse(envelope.step);
  if (!parsedStep.success) {
    return NextResponse.json({ ok: false, error: "Invalid step" }, { status: 400 });
  }

  // Pre-rendered clips, for the staged types that project audio. An item with
  // none projects audioUrl: null throughout, which the composer surfaces
  // honestly rather than dead-ending on.
  // The item's clips and (Read and Select) the server-only word pool: the same loader the session page uses.
  const audio = await loadAudio(attempt.taskType, attempt.itemId);
  const pool = await loadPool(attempt.taskType);
  const now = Date.now();

  let result;
  try {
    result = driver.advance(attempt.item.payload, attempt.response, parsedStep.data, { now, pool, seed: attempt.id, startedAt: attempt.startedAt.getTime() });
  } catch (err) {
    console.error("[det.staged.advance] driver threw:", err);
    return NextResponse.json({ ok: false, error: "Bad item" }, { status: 500 });
  }

  const view = (stored: unknown) => driver.project(attempt.item.payload, { audio, stored, now });

  if (!result.ok) {
    // A rejection is not an error page — the client may simply be out of step
    // after a reload. Hand back the CURRENT view so it can resync in place.
    return NextResponse.json(
      { ok: false, error: result.error, view: view(attempt.response) },
      { status: 409 },
    );
  }

  // Merge, never overwrite. A driver only ever patches the stage it just
  // allowed, so there is no path here that revises an earlier answer.
  const stored = mergeStoredAnswers(attempt.response, result.patch, result.progress);

  // RR-419: only if nobody else wrote this attempt since it was read (two quick taps on a timed word must not both count).
  const written = await prisma.detAttempt.updateMany({
    where: { id: attempt.id, updatedAt: attempt.updatedAt, status: { not: "SCORED" } },
    data: { response: stored as unknown as Prisma.InputJsonValue },
  });
  if (written.count === 0) {
    const fresh = await prisma.detAttempt.findFirst({ where: { id: attempt.id }, select: { response: true } });
    return NextResponse.json({ ok: false, error: "This step was already recorded.", view: view(fresh?.response) }, { status: 409 });
  }

  return NextResponse.json({ ok: true, view: view(stored) });
}
