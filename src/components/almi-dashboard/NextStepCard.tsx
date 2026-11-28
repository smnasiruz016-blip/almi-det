// RR-419 (DET-18), RR-421 · the one clear "what next" action, in the brand colour so it stands out. The reason line must come from the
// learner's real data (the caller decides it).

import Link from "next/link";
import { Icon } from "@/lively/icons";

type Props = {
  eyebrow: string;
  title: string;
  reason: string;
  href: string;
  cta: string;
};

export function NextStepCard({ eyebrow, title, reason, href, cta }: Props) {
  return (
    <div className="lv-tone-brand lv-lift relative flex h-full flex-col justify-between gap-5 overflow-hidden rounded-[1.75rem] p-7 shadow-xl">
      <svg aria-hidden className="pointer-events-none absolute -bottom-10 -right-8 h-44 w-44 opacity-25" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="8" />
        <circle cx="50" cy="50" r="26" fill="none" stroke="currentColor" strokeWidth="8" />
        <circle cx="50" cy="50" r="8" fill="currentColor" />
      </svg>
      <div className="relative">
        <p className="lv-eyebrow">{eyebrow}</p>
        <h2 className="mt-1 text-3xl font-extrabold">{title}</h2>
        <p className="mt-2 max-w-md text-base font-medium">{reason}</p>
      </div>
      <Link href={href} className="lv-btn relative self-start" style={{ background: "var(--lv-deep)", color: "var(--lv-on-deep)" }}>
        {cta} <Icon.Arrow size={20} />
      </Link>
    </div>
  );
}
