"use client";

// RR-460 · whether the visitor is signed in, for the header (the AlmiGoethe RR-452 pattern). One request per page load to
// /api/auth/session-state (RR-421: { signedIn } and nothing else), shared by the desktop nav and the mobile menu. Until it answers
// (and on the server) the answer is "signed out", which matches the static HTML, so there is no hydration mismatch; the links swap
// once it answers.
import { useEffect, useState } from "react";

let probe: Promise<boolean> | null = null;

function ask(): Promise<boolean> {
  probe ??= fetch("/api/auth/session-state", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : { signedIn: false }))
    .then((d: { signedIn?: unknown }) => d.signedIn === true)
    .catch(() => false);
  return probe;
}

export function useSignedIn(): boolean {
  const [signedIn, setSignedIn] = useState(false);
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
