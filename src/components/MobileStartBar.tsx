"use client";

// RR-419 (design addendum) · a slim "Start practicing" bar fixed to the bottom
// of the screen, on mobile only (hidden from the md breakpoint up). It is not
// shown inside the app (practice, account, admin) or on the sign-in pages, so a
// signed-in learner on a practice page never sees it. No animation.

import Link from "next/link";
import { usePathname } from "next/navigation";

const HIDDEN = /^\/(practice|account|admin|login|signup|forgot-password|reset-password|verify-email)(\/|$)/;

export function MobileStartBar() {
  const path = usePathname() ?? "/";
  if (HIDDEN.test(path)) return null;
  return (
    <>
      <div aria-hidden className="h-16 md:hidden" />
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-almi-bg-peach bg-almi-paper/95 px-4 py-2.5 backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-md items-center justify-between gap-3">
          <p className="min-w-0 text-xs text-almi-text">Free for 48 hours, no card.</p>
          <Link
            href="/signup"
            className="inline-flex min-h-[44px] flex-shrink-0 items-center justify-center rounded-full bg-almi-coral px-5 text-sm font-semibold text-almi-ink hover:bg-almi-coral-deep"
          >
            Start practicing
          </Link>
        </div>
      </div>
    </>
  );
}
