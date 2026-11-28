// RR-419 (DET-18) · the one clear "what next" action. The reason line must
// come from the learner's real data (the caller decides it).

import Link from "next/link";

type Props = {
  eyebrow: string;
  title: string;
  reason: string;
  href: string;
  cta: string;
};

export function NextStepCard({ eyebrow, title, reason, href, cta }: Props) {
  return (
    <div className="flex h-full flex-col justify-between gap-4 rounded-2xl bg-almi-ink p-6 text-almi-on-dark">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-almi-accent">{eyebrow}</p>
        <h2 className="mt-1 text-xl font-semibold">{title}</h2>
        <p className="mt-2 text-sm text-almi-on-dark/85">{reason}</p>
      </div>
      <Link
        href={href}
        className="inline-flex min-h-[48px] items-center justify-center self-start rounded-full bg-almi-accent px-6 py-3 text-base font-semibold text-almi-ink hover:bg-almi-accent-deep focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-almi-accent/40"
      >
        {cta} →
      </Link>
    </div>
  );
}
