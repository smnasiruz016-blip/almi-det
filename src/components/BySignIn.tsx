"use client";

// RR-495 · the home and /free pages are STATIC (cached hourly), so they cannot read the session. Their offer lines said
// "try free for 48 hours" to signed-in learners, whose 48 hours start when the account is created (src/lib/billing/taste.ts).
// This shows `signedOut` (the static HTML) until /api/auth/session-state answers, then `signedIn` for a learner who is signed in.
import type { ReactNode } from "react";
import { useSignedIn } from "@/components/useSignedIn";

export function BySignIn({ signedOut, signedIn }: { signedOut: ReactNode; signedIn: ReactNode }) {
  return <>{useSignedIn() === true ? signedIn : signedOut}</>;
}
