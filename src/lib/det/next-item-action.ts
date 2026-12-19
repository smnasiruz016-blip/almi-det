"use server";

// RR-465 · "Next item" after a timed writing practice item ran out under the AI floor. It starts a new practice session for the same
// task type through the learner's own picker (startSession → pickForLearner), under the same start rule as "Begin practice"
// (mayStart). The unanswered item stays as it was (it counts as served, so the picker moves on to another item). Never in the mock.

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DET_TASKS } from "@/lib/det/registry";
import { startSession } from "@/lib/det/session";
import { mayStart } from "@/lib/billing/may-start";
import { guestAttempt, isGuestAttempt, startGuest } from "@/lib/det/guest";
import { variantOf } from "@/lib/det/variants";

export async function nextItemAction(formData: FormData): Promise<void> {
  const attemptId = String(formData.get("attemptId") ?? "");
  // RR-476: a visitor's free item (no account): the next one in their own order
  if (isGuestAttempt(attemptId)) {
    const g = await guestAttempt({ id: attemptId });
    if (!g) redirect("/free");
    await startGuest(g.attempt.taskType);
    redirect(`/free/${DET_TASKS[g.attempt.taskType].slug}`);
  }
  const user = await requireUser();
  const attempt = attemptId
    ? await prisma.detAttempt.findFirst({
        where: { id: attemptId, userId: user.id },
        select: { taskType: true, sessionId: true, item: { select: { payload: true } }, session: { select: { mode: true } } },
      })
    : null;
  if (!attempt) redirect("/practice");
  if (attempt.session?.mode === "MOCK" && attempt.sessionId) redirect(`/practice/session/${attempt.sessionId}`);
  const def = DET_TASKS[attempt.taskType];
  if (!def || !def.live) redirect("/practice");
  if (!mayStart(def, user)) redirect("/pricing");
  const variant = variantOf(attempt.item.payload);
  if (variant) {
    const next = await startSession({ userId: user.id, mode: "ADAPTIVE", taskType: def.taskType, variant });
    redirect(next ? `/practice/session/${next}` : "/practice");
  }
  const id = await startSession({ userId: user.id, mode: "ADAPTIVE", taskType: def.taskType });
  if (!id) redirect(`/practice/${def.slug}?empty=1`);
  redirect(`/practice/session/${id}`);
}
