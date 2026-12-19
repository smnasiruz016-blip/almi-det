"use client";

// RR-460 · whether the visitor is signed in, for the header (the AlmiGoethe RR-452 pattern). One request per page load to
// /api/auth/session-state (RR-421: { signedIn } and nothing else), shared by the desktop nav and the mobile menu. RR-476: until it
// answers (and on the server) the answer is null, "not known yet", and the header shows neither Log in nor Account. Before, it assumed
// "signed out", so a signed-in learner saw "Log in" for a moment on every page.
import { useEffect, useState } from "react";

let probe: Promise<boolean> | null = null;

function ask(): Promise<boolean> {
  probe ??= fetch("/api/auth/session-state", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : { signedIn: false }))
    .then((d: { signedIn?: unknown }) => d.signedIn === true)
    .catch(() => false);
  return probe;
}

export function useSignedIn(): boolean | null {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  useEffect(() => {
    let alive = true;
    void ask().then((v) => {
      if (alive) setSignedIn(v);
    });
    return () => {
      alive = false;
    };
  }, []);
  return signedIn;
}
