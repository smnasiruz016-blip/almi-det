"use client";

// RR-419 (design addendum), RR-421 · the sticky "Start practicing free" bar at the bottom of PUBLIC pages on mobile, for visitors who
// are NOT signed in. It is never shown inside the app (practice, account, admin) or on the sign-in pages, and it waits for
// /api/auth/session-state to say the visitor is signed out (the bar is fixed, so appearing late moves nothing on the page).

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { StickyCta } from "@/lively/client";

const HIDDEN = /^\/(practice|account|admin|login|signup|forgot-password|reset-password|verify-email)(\/|$)/;

export function MobileStartBar() {
  const path = usePathname() ?? "/";
  const [signedOut, setSignedOut] = useState(false);
  const hidden = HIDDEN.test(path);
  useEffect(() => {
    if (hidden) return;
    let live = true;
    fetch("/api/auth/session-state", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { signedIn: true }))
      .then((j: { signedIn?: boolean }) => { if (live) setSignedOut(j.signedIn === false); })
      .catch(() => {});
    return () => { live = false; };
  }, [hidden]);
  return <StickyCta show={!hidden && signedOut} text="Free for 48 hours, no card." cta="Start practicing free" href="/signup" />;
}
