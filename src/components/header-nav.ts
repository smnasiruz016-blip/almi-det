// RR-460 · the header's own links, by sign-in state (shared by HeaderAuthNav and HeaderMobileMenu); the AlmiGoethe RR-452 pattern.
// Before RR-460 the header was a static server component that always said "Log in" and "Start practicing free", also to a
// signed-in learner.
export const SIGNED_OUT_NAV = [
  { label: "Practice free", href: "/free" }, // RR-476: objective practice needs no account
  { label: "Log in", href: "/login" },
] as const;

export const SIGNED_IN_NAV = [
  { label: "Practice", href: "/practice" },
  { label: "Mock test", href: "/practice/mock" },
  { label: "Account", href: "/account" },
] as const;

/** RR-476: while the sign-in state is not known yet, only what is true for everyone. */
export const UNKNOWN_NAV = [{ label: "Pricing", href: "/pricing" }] as const;

export const navFor = (signedIn: boolean | null) => (signedIn === null ? UNKNOWN_NAV : signedIn ? SIGNED_IN_NAV : SIGNED_OUT_NAV);

// Primary CTA (signed out only) → create an account and start practicing.
export const GET_STARTED_HREF = "/signup";
export const GET_STARTED_LABEL = "Start practicing free";
