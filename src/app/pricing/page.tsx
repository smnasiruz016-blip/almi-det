import Link from "next/link";
import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { isBillingEnabled } from "@/lib/billing/plans";
import { FREE_PART_LINE } from "@/lib/billing/free-part";
// Family GlobalHeader + GlobalFooter come from the root layout.
import { PricingCheckoutButton } from "./PricingCheckoutButton";
import { Icon } from "@/lively/icons";

export const metadata: Metadata = {
  title: "Pricing — try free for 48 hours, no card",
  description:
    "AlmiDET Pro — try free for 48 hours, no card. Then $12/month. Cancel anytime. Objective Reading and Listening practice is always free. Honest AI feedback on writing and speaking, a full mock test, and Listening, Speaking, Reading and Writing estimates on the 10–160 scale.",
};

const FEATURES = [
  "Honest AI feedback on writing and speaking, against the official criteria",
  "A full mock with the official number of each task, every section timed, and a short mock when you have less time",
  "A mock report like the official one: the overall score, eight subscores and the CEFR level, as an unofficial estimate",
  "Listening, Speaking, Reading and Writing estimates on the 10–160 scale, shown as ranges (never one exact number)",
  "Adaptive practice that adjusts to your level",
  "Original material — never copied from Duolingo",
  "Cancel anytime from your account",
];

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<{ cancelled?: string }>;
}) {
  const user = await getCurrentUser();
  const params = await searchParams;
  const billingLive = isBillingEnabled();

  return (
    <div className="flex flex-1 flex-col" style={{ background: "var(--lv-soft)" }}>
      {/* RR-421: a full-width coloured band; the plan card rises out of it */}
      <section className="lv-tone-deep relative isolate overflow-hidden px-6 pb-36 pt-14 text-center sm:pt-20">
        <svg aria-hidden className="pointer-events-none absolute inset-0 -z-10 h-full w-full" preserveAspectRatio="none" viewBox="0 0 1200 400">
          <circle cx="1060" cy="60" r="190" fill="var(--lv-deep-2)" />
          <circle cx="140" cy="380" r="150" fill="var(--lv-deep-2)" opacity="0.8" />
        </svg>
        <p className="lv-eyebrow lv-accent-text">Pricing</p>
        <h1 className="lv-h1 mx-auto mt-3 max-w-3xl text-balance">
          {/* RR-495 A4: a signed-in learner's 48 hours began at sign-up; they are not offered them again */}
          {user ? (
            <>
              <span className="lv-accent-text">$12/month</span> unlocks the AI feedback and the timed mocks.
            </>
          ) : (
            <>
              Try free for <span className="lv-accent-text">48 hours</span>, no card. Then $12/month.
            </>
          )}
        </h1>
        <p className="lv-lead lv-muted mx-auto mt-5 max-w-2xl">
          One subscription for AI feedback and the timed mocks. Cancel anytime. The objective Reading and Listening tasks are{" "}
          <Link href="/free" className="font-bold underline underline-offset-4">always free</Link>.
        </p>
      </section>
      <main className="mx-auto -mt-28 w-full max-w-5xl flex-1 px-6 pb-16">

        {params.cancelled && (
          <p className="mx-auto mt-6 max-w-md rounded-xl border border-almi-bg-peach bg-almi-paper px-4 py-3 text-center text-sm text-almi-text">
            Checkout cancelled. You can try again whenever you&apos;re ready.
          </p>
        )}

        {!billingLive && (
          <p className="mx-auto mt-6 max-w-md rounded-xl border border-almi-bg-peach bg-almi-paper px-4 py-3 text-center text-sm text-almi-text-muted">
            Billing is in setup. Unlocking opens shortly — leave your email on the homepage to be notified.
          </p>
        )}

        <div className="mx-auto grid max-w-md gap-6">
          <PlanCard
            name="Pro"
            price="$12"
            period="/month"
            blurb="One subscription. Cancel anytime."
            features={FEATURES}
            plan="monthly"
            isLoggedIn={Boolean(user)}
            billingLive={billingLive}
            featured
          />
        </div>

        <p className="mt-10 text-center text-xs text-almi-text-muted">
          No card for the free 48 hours. When you unlock, $12 is charged at checkout and then monthly; cancel anytime from your account.
        </p>
        {/* RR-460: the free part, worded from what the code does (src/lib/billing/free-part.ts) */}
        <p className="mx-auto mt-3 max-w-2xl text-center text-xs text-almi-text-muted" data-free-part>
          {FREE_PART_LINE}
        </p>
      </main>
    </div>
  );
}

function PlanCard({
  name,
  price,
  period,
  blurb,
  features,
  plan,
  isLoggedIn,
  billingLive,
  featured,
}: {
  name: string;
  price: string;
  period: string;
  blurb: string;
  features: string[];
  plan: "monthly" | "yearly";
  isLoggedIn: boolean;
  billingLive: boolean;
  featured?: boolean;
}) {
  return (
    <div
      className={
        "lv-card relative p-8 shadow-2xl " + (featured ? "ring-4 ring-[var(--lv-brand)]" : "")
      }
    >
      {featured && (
        <p className="lv-chip mb-3" style={{ background: "var(--lv-brand)", color: "var(--lv-on-brand)" }}>
          One plan, everything included
        </p>
      )}
      <h2 className="text-2xl font-extrabold text-almi-ink">{name}</h2>
      <p className="mt-2">
        <span className="text-6xl font-extrabold text-almi-ink">{price}</span>
        <span className="text-almi-text-muted">{period}</span>
      </p>
      <p className="mt-2 text-sm text-almi-text-muted">{blurb}</p>

      <ul className="mt-6 space-y-3 text-base text-almi-text">
        {features.map((f) => (
          <li key={f} className="flex items-start gap-3">
            <Icon.Check size={22} className="mt-0.5 flex-shrink-0" style={{ color: "var(--lv-brand-ink)" }} />
            <span>{f}</span>
          </li>
        ))}
      </ul>

      <div className="mt-8">
        {!isLoggedIn ? (
          <Link
            href="/signup"
            className="lv-btn lv-btn-primary w-full"
          >
            Try free for 48 hours, no card
          </Link>
        ) : (
          <PricingCheckoutButton plan={plan} disabled={!billingLive} />
        )}
      </div>
    </div>
  );
}
