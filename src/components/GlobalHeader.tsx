// AlmiDET header. RR-398: on top, the AlmiWorld family bar (logo + Home to almiworld.com, and the same menus as almiworld.com)
// from the one generated kit; under it AlmiDET's own wordmark, Practice, Log in and its own button. The old family strip (with its
// eBooks and WordPress links) is gone. RR-460: the links follow the sign-in state (HeaderAuthNav): signed in → Account.

import Link from "next/link";
import { AlmiWorldBar } from "@/components/almiworld/AlmiWorldBar";
import { HeaderMobileMenu } from "./HeaderMobileMenu";
import { HeaderAuthNav } from "./HeaderAuthNav";

// RR-460: the links depend on the sign-in state, so they live in a client component (HeaderAuthNav) fed by
// /api/auth/session-state; this header stays a static server component. Re-exported for anything that imported them from here.
export { SIGNED_OUT_NAV as PRODUCT_NAV, GET_STARTED_HREF } from "./header-nav";

export function GlobalHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-almi-bg-peach bg-almi-bg/95 backdrop-blur">
      <AlmiWorldBar />
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="inline-flex shrink-0 items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-almi-coral focus-visible:ring-offset-2 focus-visible:ring-offset-almi-bg"
        >
          <span aria-hidden className="flex h-9 w-9 items-center justify-center rounded-lg bg-almi-coral text-lg font-bold text-white">A</span>
          <span className="text-xl font-semibold tracking-tight text-almi-ink">AlmiDET</span>
        </Link>

        {/* Desktop: AlmiDET's own actions (the family menus are in the AlmiWorld bar above). */}
        <div className="hidden flex-1 flex-col items-end gap-2 lg:flex">
          <HeaderAuthNav />
        </div>

        <div className="lg:hidden">
          <HeaderMobileMenu />
        </div>
      </div>
    </header>
  );
}
