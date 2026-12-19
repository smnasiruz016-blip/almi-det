// GET /api/det/audio/[attemptId] — the Listen and Type prompt audio.
//
// The item's clip is pre-rendered (RR-419: free Edge voices, committed under public/audio/rr419/ and pointed to by DetItemAudio), so
// this route only checks that the attempt is the caller's own Listen and Type attempt and redirects to the clip. The sentence text
// never reaches the client: it is the answer.
//
// RR-419 (DET-11): NO PAID TEXT-TO-SPEECH, EVER. The on-demand synthesis fallback that used to run here when an item had no clip is
// gone. An item without a clip answers 404 "audio not ready", and the composer says so; nothing is ever synthesized per request.

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { guestAttempt, isGuestAttempt } from "@/lib/det/guest";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ attemptId: string }> },
): Promise<Response> {
  const { attemptId } = await ctx.params;

  let attempt: { itemId: string; taskType: string } | null;
  if (isGuestAttempt(attemptId)) {
    attempt = (await guestAttempt({ id: attemptId }))?.attempt ?? null; // RR-476: a visitor's own open item
  } else {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ ok: false, error: "Not authenticated" }, { status: 401 });
    attempt = await prisma.detAttempt.findFirst({ where: { id: attemptId, userId: user.id }, select: { itemId: true, taskType: true } });
  }
  if (!attempt || attempt.taskType !== "LISTEN_AND_TYPE") {
    return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
  }

  // The redirect is per-user and auth-gated, so it stays private/no-store; the clip itself is a static file with its own caching.
  const pre = await prisma.detItemAudio.findUnique({
    where: { itemId_seg: { itemId: attempt.itemId, seg: 0 } },
    select: { audioUrl: true },
  });
  if (!pre?.audioUrl) {
    return NextResponse.json({ ok: false, error: "Audio not ready" }, { status: 404 });
  }
  return new Response(null, {
    status: 302,
    headers: { Location: pre.audioUrl, "Cache-Control": "private, no-store" },
  });
}
