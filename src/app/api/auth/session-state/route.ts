// GET /api/auth/session-state — RR-421: { signedIn } and nothing else, so the static public pages can hide the sticky "Start
// practicing free" bar from a signed-in learner without making every page dynamic. No user data leaves this route.
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(): Promise<NextResponse> {
  const user = await getCurrentUser();
  return NextResponse.json({ signedIn: Boolean(user) }, { headers: { "Cache-Control": "private, no-store" } });
}
