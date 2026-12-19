"use client";

// RR-476 · shows its children only once the browser knows that nobody is signed in: a signed-in learner never sees "Log in", not even for
// a moment. The pages that use it stay static.

import type { ReactNode } from "react";
import { useSignedIn } from "@/components/useSignedIn";

export function SignedOutOnly({ children }: { children: ReactNode }) {
  return useSignedIn() === false ? <>{children}</> : null;
}
