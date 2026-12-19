// Unified submit endpoint for every DET task. The route does NOT branch on task
// type — it looks the handler up in the registry, runs it, turns the result
// into an honest per-subscore practice range, and persists. AI tasks are gated
// on paid access; objective tasks are free practice. Speak About the Photo
// arrives as multipart audio, which is transcribed (Whisper) before scoring.

import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { hasPaidAccess, isEmailVerified } from "@/lib/billing/plans";
import { aiGate } from "@/lib/billing/free-access";
import { prisma } from "@/lib/prisma";
import { DET_HANDLERS, DET_TASKS } from "@/lib/det/registry";
import { fractionToRange } from "@/lib/det/scale";
import { subscoreEstimateFromSkill } from "@/lib/det/subscores";
import { transcribeAudio } from "@/lib/ai/openai";
import {
  SPEAKING_DAILY_CAP,
  speakingCapMessage,
  startOfDay,
} from "@/lib/det/speaking";
import { isSpeakingTask, speakingTaskFor, speakingTaskTypes } from "@/lib/det/speaking-tasks";
import { belowAiFloor } from "@/lib/det/words";
import { mockSubmitRefusal } from "@/lib/det/mock-close";
import { isGuestAttempt, submitGuest } from "@/lib/det/guest";
import { isAlwaysFree } from "@/lib/det/always-free";

export const runtime = "nodejs";

/** RR-397: the AI-rated Writing task types (one AI-scored Writing in the free 48 hours counts across all of them). */
const AI_WRITING_TYPES = (Object.keys(DET_TASKS) as (keyof typeof DET_TASKS)[]).filter(
  (t) => DET_TASKS[t].skill === "WRITING" && DET_TASKS[t].scoringMode === "AI",
);

export async function POST(req: Request): Promise<NextResponse> {
  const contentType = req.headers.get("content-type") ?? "";
  let attemptId = "";
  let responseValue: unknown = {};
  let timeSpent = 0;
  let audio: { file: Blob; durationSeconds: number } | null = null;

  if (contentType.includes("multipart/form-data")) {
    const form = await req.formData();
    attemptId = String(form.get("attemptId") ?? "");
    timeSpent = Number(form.get("timeSpentSeconds") ?? 0);
    const f = form.get("audio");
    const dur = Number(form.get("durationSeconds") ?? 0);
    if (f instanceof Blob) {
      audio = { file: f, durationSeconds: Number.isFinite(dur) ? dur : 0 };
    }
  } else {
    let body: { attemptId?: unknown; response?: unknown; timeSpentSeconds?: unknown };
    try {
      body = (await req.json()) as typeof body;
    } catch {
      return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
    }
    attemptId = typeof body.attemptId === "string" ? body.attemptId : "";
    responseValue = body.response ?? {};
    timeSpent = typeof body.timeSpentSeconds === "number" ? body.timeSpentSeconds : 0;
  }

  if (!attemptId) {
    return NextResponse.json({ ok: false, error: "Missing attemptId" }, { status: 400 });
  }
  // RR-476: a visitor's free objective practice (no account, nothing stored here, no AI): src/lib/det/guest.ts
  if (isGuestAttempt(attemptId)) {
    if (audio) return NextResponse.json({ ok: false, error: "This task needs an account." }, { status: 401 });
    const r = await submitGuest(attemptId, responseValue);
    return NextResponse.json(r.body, { status: r.status });
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Not authenticated" }, { status: 401 });
  }

  const attempt = await prisma.detAttempt.findFirst({
    where: { id: attemptId, userId: user.id },
    include: { item: true },
  });
  if (!attempt) {
    return NextResponse.json({ ok: false, error: "Attempt not found" }, { status: 404 });
  }
  if (attempt.status === "SCORED") {
    return NextResponse.json({ ok: true, alreadyScored: true });
  }
  // RR-460: a mock section whose time ran out while the learner was away is never submitted silently (the page offers
  // "Submit what I had" / "Start this section again" instead, through /api/det/mock/close).
  const away = await mockSubmitRefusal(attempt);
  if (away) return NextResponse.json({ ok: false, error: `${away}.`, away: true }, { status: 409 });

  const def = DET_TASKS[attempt.taskType];
  const handler = DET_HANDLERS[attempt.taskType];
  if (!handler) {
    return NextResponse.json(
      { ok: false, error: "This task is not available yet" },
      { status: 400 },
    );
  }

  // SPEAKING GUARDS, before anything is spent.
  //
  // Speak About the Photo still submits through this route rather than
  // /api/det/speak/submit, and it transcribes — so without this it would be the
  // one microphone task with no daily cap, and the cap would bound every
  // speaking type except the one that has been live longest. The kernel owns the
  // numbers and the wording; this is the same guard, applied where that type
  // actually arrives.
  // RR-397: set when the free-48-hours door (aiGate) has already admitted this AI scoring, so it is not asked twice.
  let aiAdmitted = false;
  // RR-399 A3: gives a reserved free AI use back when nothing was delivered (the AI call failed, or the request stopped before it).
  let releaseFree: () => Promise<void> = async () => {};
  if (isSpeakingTask(attempt.taskType)) {
    // RR-397: paid users as before (hasPaidAccess inside aiGate); a free account inside its 48 hours from sign-up (no card),
    // with a verified email, gets ONE scored Speaking (any speaking type: each is transcribed), within today's free-AI budget.
    // "Used" = a speaking attempt the account already had SCORED (a real result, never a click).
    if (!hasPaidAccess(user) && !isEmailVerified(user)) {
      return NextResponse.json(
        { ok: false, error: "Please verify your email first.", upgradeUrl: "/pricing" },
        { status: 403 },
      );
    }
    const gate = await aiGate(user, "SPEAKING", () =>
      prisma.detAttempt.count({ where: { userId: user.id, taskType: { in: speakingTaskTypes() }, status: "SCORED" } }),
    );
    if (!gate.ok) return NextResponse.json(gate.body, { status: gate.status });
    aiAdmitted = true;
    releaseFree = gate.release;
    const usedToday = await prisma.detAttempt.count({
      where: {
        userId: user.id,
        taskType: { in: speakingTaskTypes() },
        submittedAt: { gte: startOfDay(new Date()) },
      },
    });
    if (usedToday >= SPEAKING_DAILY_CAP) {
      await releaseFree();
      return NextResponse.json(
        { ok: false, error: speakingCapMessage(SPEAKING_DAILY_CAP) },
        { status: 429 },
      );
    }
  }

  // RR-460: the real-words floor, checked on the server BEFORE any free-AI door. Under it the handler calls no AI (it records a
  // "too short" result), so no free AI use is reserved or counted for it. Pure: prepareResponse only merges stored + posted.
  const floorText = handler.aiFloorText?.(
    handler.prepareResponse ? handler.prepareResponse({ stored: attempt.response, incoming: responseValue }) : responseValue,
  );
  const underFloor = floorText !== undefined && belowAiFloor(floorText);

  // AI feedback is a paid feature; objective auto-marking is free practice.
  if (handler.mode === "AI" && !aiAdmitted && !(underFloor && def.skill === "WRITING")) {
    if (def.skill === "WRITING") {
      // RR-397: paid users as before; a free account inside its 48 hours (no card), with a verified email, gets ONE
      // AI-scored Writing, within today's free-AI budget. "Used" = a Writing attempt the account already had SCORED.
      if (!hasPaidAccess(user) && !isEmailVerified(user)) {
        return NextResponse.json(
          { ok: false, error: "Please verify your email first.", upgradeUrl: "/pricing" },
          { status: 403 },
        );
      }
      const gate = await aiGate(user, "WRITING", () =>
        // RR-460: only attempts that actually received an AI rating (a "too short" result has no aiModel) count as used
        prisma.detAttempt.count({ where: { userId: user.id, taskType: { in: AI_WRITING_TYPES }, status: "SCORED", aiModel: { not: null } } }),
      );
      if (!gate.ok) return NextResponse.json(gate.body, { status: gate.status });
      releaseFree = gate.release;
    } else if (!hasPaidAccess(user) && !isAlwaysFree(attempt.taskType)) {
      // RR-397: paid only. RR-476: Interactive Listening is free to practice; without Pro its summary is not rated by AI (aiAllowed).
      return NextResponse.json(
        { ok: false, error: "AI feedback on this task is part of AlmiDET Pro. Unlock for $12/month.", upgradeUrl: "/pricing" },
        { status: 402 },
      );
    }
  }

  // Speaking: transcribe the uploaded audio before scoring.
  if (audio) {
    try {
      const transcript = await transcribeAudio({
        file: audio.file,
        filename: "speech.webm",
        durationSeconds: audio.durationSeconds,
        userId: user.id,
        // Explicit rather than relying on the default, so this type's ledger
        // label comes from the same registry every other speaking type reads.
        feature: speakingTaskFor(attempt.taskType)?.transcribeFeature,
      });
      responseValue = { transcript };
    } catch (err) {
      console.error("[det.submit] transcription failed:", err);
      await releaseFree();
      return NextResponse.json(
        { ok: false, error: "Could not transcribe your recording. Try again." },
        { status: 500 },
      );
    }
  }

  // Multi-stage tasks record their earlier answers server-side as they go, so
  // what the client posts at the end is not the whole response. The handler
  // reconciles the two; without this the last request would overwrite every
  // stored answer and the stage locks would protect nothing. Single-stage tasks
  // declare no hook and their posted response is used verbatim, as before.
  const scoredResponse = handler.prepareResponse
    ? handler.prepareResponse({ stored: attempt.response, incoming: responseValue })
    : responseValue;

  // RR-476: an always-free task never asks the AI for a learner without paid access; only its keyed parts are scored.
  const aiAllowed = !isAlwaysFree(attempt.taskType) || hasPaidAccess(user);

  let run;
  try {
    run = await handler.run({
      ai: aiAllowed,
      payload: attempt.item.payload,
      response: scoredResponse,
      userId: user.id,
    });
  } catch (err) {
    console.error("[det.submit] scoring failed:", err);
    await releaseFree();
    return NextResponse.json(
      { ok: false, error: "Could not score this attempt. Try again in a moment." },
      { status: 500 },
    );
  }

  const skillRange = fractionToRange(run.fraction);
  const subscoreEstimate = subscoreEstimateFromSkill(def.skill, skillRange);
  const timeSpentSeconds =
    Number.isFinite(timeSpent) && timeSpent >= 0 ? Math.round(timeSpent) : 0;

  await prisma.detAttempt.update({
    where: { id: attempt.id },
    data: {
      status: "SCORED",
      response: (scoredResponse ?? {}) as Prisma.InputJsonValue,
      pointsEarned: run.pointsEarned,
      pointsMax: run.pointsMax,
      subscoreEstimate: subscoreEstimate as unknown as Prisma.InputJsonValue,
      feedback: (run.feedback ?? Prisma.JsonNull) as Prisma.InputJsonValue,
      aiModel: run.telemetry?.aiModel ?? null,
      costCents: run.telemetry?.costCents ?? null,
      latencyMs: run.telemetry?.latencyMs ?? null,
      submittedAt: new Date(),
      timeSpentSeconds,
    },
  });

  return NextResponse.json({ ok: true });
}
