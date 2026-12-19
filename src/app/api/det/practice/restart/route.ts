// POST /api/det/practice/restart { attemptId, mode } · RR-476, the practice clock (src/lib/det/practice-clock.ts).
//
//   mode "clock"   "Try again" at zero (RR-465): the same item, what was written is kept, the time starts again
//   mode "fresh"   "Start this item again" after the time ran out while the learner was away: the same item, empty, with its full time
//
// Only once the time is over, only the caller's own attempt (or a visitor's own open item), and never inside a mock (the mock has its own
// rule: /api/det/mock/close).

import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { practiceDeadline } from "@/lib/det/practice-clock";
import { partStartedAt } from "@/lib/det/staged";
import { isGuestAttempt, restartGuest } from "@/lib/det/guest";

export const runtime = "nodejs";

function change(mode: "clock" | "fresh") {
  return (stored: unknown, now: number): { response?: unknown; startedAt?: number } => {
    if (mode === "fresh") return { response: {}, startedAt: now };
    // a later part has its own start: only that part's clock starts again, the parts before it stay as they are
    return partStartedAt(stored) !== null ? { response: { ...(stored as object), run: { partAt: now } } } : { startedAt: now };
  };
}

export async function POST(req: Request): Promise<NextResponse> {
  let body: { attemptId?: unknown; mode?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }
  const attemptId = typeof body.attemptId === "string" ? body.attemptId : "";
  const mode = body.mode === "clock" || body.mode === "fresh" ? body.mode : null;
  if (!attemptId || !mode) return NextResponse.json({ ok: false, error: "Missing attemptId or mode" }, { status: 400 });

  const refused = () => NextResponse.json({ ok: false, error: "The time of this item is not over." }, { status: 409 });
  if (isGuestAttempt(attemptId)) return (await restartGuest(attemptId, change(mode))) ? NextResponse.json({ ok: true }) : refused();

  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ ok: false, error: "Not authenticated" }, { status: 401 });
  const attempt = await prisma.detAttempt.findFirst({
    where: { id: attemptId, userId: user.id },
    include: { item: { select: { payload: true } }, session: { select: { mode: true } } },
  });
  if (!attempt || attempt.status !== "IN_PROGRESS" || attempt.session?.mode === "MOCK") return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
  const now = Date.now();
  const deadline = practiceDeadline(attempt.taskType, attempt.startedAt.getTime(), attempt.response, attempt.item.payload);
  if (deadline === null || now < deadline - 3_000) return refused();
  const c = change(mode)(attempt.response, now);
  await prisma.detAttempt.updateMany({
    where: { id: attempt.id, status: "IN_PROGRESS" },
    data: {
      ...(c.response !== undefined ? { response: c.response as Prisma.InputJsonValue } : {}),
      ...(c.startedAt !== undefined ? { startedAt: new Date(c.startedAt) } : {}),
    },
  });
  return NextResponse.json({ ok: true });
}
