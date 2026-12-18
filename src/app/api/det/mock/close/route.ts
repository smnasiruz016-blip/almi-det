// POST /api/det/mock/close { attemptId, action: "timeup" | "submit" | "restart" } — RR-460, the mock countdown standard.
// "timeup" is sent by the section clock at zero while the learner is on the page; "submit" and "restart" are the learner's explicit
// choice after the time ran out while they were away. The rules (and the deadline, which lives on the server) are in
// src/lib/det/mock-close.ts and src/lib/det/mock-clock.ts. RR-397: paid only — the mock is never part of the free 48 hours, so an AI
// rating of what was stored is only asked for a learner with paid access (and above the real-words floor).

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { hasPaidAccess } from "@/lib/billing/plans";
import { closeMockSection } from "@/lib/det/mock-close";
import type { MockCloseAction } from "@/lib/det/mock-clock";

export const runtime = "nodejs";
export const maxDuration = 60;

const ACTIONS: readonly MockCloseAction[] = ["timeup", "submit", "restart"];

export async function POST(req: Request): Promise<NextResponse> {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ ok: false, error: "Not authenticated" }, { status: 401 });
  let body: { attemptId?: unknown; action?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }
  const attemptId = typeof body.attemptId === "string" ? body.attemptId : "";
  const action = ACTIONS.find((a) => a === body.action);
  if (!attemptId || !action) return NextResponse.json({ ok: false, error: "Missing attemptId or action" }, { status: 400 });

  const result = await closeMockSection({ userId: user.id, attemptId, action, paid: hasPaidAccess(user) });
  if (!result.ok) return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
