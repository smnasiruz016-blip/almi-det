// Lively UI kit · the server-rendered building blocks (no client JavaScript of their own). Product-neutral: all copy and data come in
// as props, all colour from the --lv-* tokens.

import Link from "next/link";
import type { ReactNode } from "react";
import { Reveal } from "./Reveal";
import { Icon, SkillIcon, type SkillKey } from "./icons";

/** A big, obvious button (a link). `primary` is the brand fill with a hover lift. */
export function CtaLink({ href, children, variant = "primary", size = "lg", className = "" }: { href: string; children: ReactNode; variant?: "primary" | "ghost"; size?: "lg" | "sm"; className?: string }) {
  return (
    <Link href={href} className={`lv-btn ${variant === "primary" ? "lv-btn-primary" : "lv-btn-ghost"} ${size === "sm" ? "lv-btn-sm" : ""} ${className}`}>
      {children}
      {variant === "primary" && <Icon.Arrow size={20} />}
    </Link>
  );
}

/** Full-width coloured hero: copy on one side, an illustration on the other, soft original shapes behind. */
export function HeroBlock({ eyebrow, title, lead, actions, note, art }: { eyebrow: string; title: ReactNode; lead: ReactNode; actions: ReactNode; note?: ReactNode; art: ReactNode }) {
  return (
    <section className="lv-tone-deep relative isolate overflow-hidden px-6 pb-20 pt-14 sm:pt-20">
      <svg aria-hidden className="pointer-events-none absolute inset-0 -z-10 h-full w-full" preserveAspectRatio="none" viewBox="0 0 1200 600">
        <circle cx="1080" cy="80" r="220" fill="var(--lv-deep-2)" />
        <circle cx="120" cy="560" r="180" fill="var(--lv-deep-2)" opacity="0.8" />
        <path d="M0 520 C 300 440, 520 600, 820 520 S 1200 470, 1200 470 V600 H0Z" fill="var(--lv-brand)" opacity="0.12" />
      </svg>
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="min-w-0">
          <p className="lv-eyebrow lv-accent-text">{eyebrow}</p>
          <h1 className="lv-h1 mt-4 text-balance">{title}</h1>
          <p className="lv-lead lv-muted mt-6 max-w-xl">{lead}</p>
          <div className="mt-9 flex flex-wrap items-center gap-4">{actions}</div>
          {note && <p className="lv-muted mt-5 text-sm">{note}</p>}
        </div>
        <div className="min-w-0">{art}</div>
      </div>
    </section>
  );
}

/** A section with a tone (strong and soft alternate) and a centred heading. */
export function Section({ tone, id, eyebrow, title, intro, children, width = "max-w-6xl" }: { tone: "deep" | "brand" | "soft" | "paper"; id: string; eyebrow?: string; title: ReactNode; intro?: ReactNode; children: ReactNode; width?: string }) {
  return (
    <section aria-labelledby={id} className={`lv-section lv-tone-${tone}`}>
      <div className={`mx-auto ${width}`}>
        <Reveal className="text-center">
          {eyebrow && <p className={`lv-eyebrow ${tone === "deep" ? "lv-accent-text" : "lv-accent-text"}`}>{eyebrow}</p>}
          <h2 id={id} className={`lv-h2 mt-2 ${tone === "deep" || tone === "brand" ? "" : "lv-ink"}`}>{title}</h2>
          {intro && <p className={`lv-lead mx-auto mt-4 max-w-2xl ${tone === "brand" ? "" : "lv-muted"}`}>{intro}</p>}
        </Reveal>
        <div className="mt-12">{children}</div>
      </div>
    </section>
  );
}

/** Numbered steps with an icon each, joined by a dotted line that draws itself when the row is seen. */
export function Steps({ steps }: { steps: { title: string; detail: string; icon: ReactNode }[] }) {
  return (
    <Reveal as="ol" className="relative grid gap-10 sm:grid-cols-3">
      <li aria-hidden className="lv-draw pointer-events-none absolute left-[16.6%] right-[16.6%] top-9 hidden border-t-4 border-dotted sm:block" style={{ borderColor: "var(--lv-brand)" }} />
      {steps.map((s, i) => (
        <li key={s.title} className="relative text-center">
          <span className="relative mx-auto flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-full shadow-lg" style={{ background: "var(--lv-brand)", color: "var(--lv-on-brand)" }}>
            {s.icon}
            <span className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full text-sm font-extrabold" style={{ background: "var(--lv-deep)", color: "var(--lv-on-deep)" }}>{i + 1}</span>
          </span>
          <h3 className="lv-h3 lv-ink mt-4">{s.title}</h3>
          <p className="lv-muted mx-auto mt-2 max-w-xs text-base">{s.detail}</p>
        </li>
      ))}
    </Reveal>
  );
}

/** A benefit card: icon, title, one true sentence. Lifts on hover; fades in on scroll. */
export function BenefitCard({ icon, title, detail, delay = 0 }: { icon: ReactNode; title: string; detail: string; delay?: number }) {
  return (
    <Reveal as="li" delay={delay} className="lv-card lv-lift flex items-start gap-4 p-6">
      <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl" style={{ background: "var(--lv-soft)", color: "var(--lv-brand-ink)" }}>{icon}</span>
      <div>
        <h3 className="lv-h3 lv-ink">{title}</h3>
        <p className="lv-muted mt-1.5 text-base">{detail}</p>
      </div>
    </Reveal>
  );
}

/** A skill card: big icon, label, the honest range (or an empty state), and a coloured bar. */
export function SkillCard({ skill, label, meaning, range, rangeText, emptyText, color, fill, countText, scale, delay = 0 }: { skill: SkillKey; label: string; meaning: string; range: readonly [number, number] | null; rangeText: string; emptyText: string; color: string; fill: string; countText: string; scale: { min: number; max: number }; delay?: number }) {
  const f = (v: number) => (v - scale.min) / (scale.max - scale.min);
  return (
    <Reveal delay={delay} className="lv-card lv-lift flex h-full flex-col p-6">
      <div className="flex items-center gap-3">
        <SkillIcon skill={skill} color={color} size={60} />
        <div className="min-w-0">
          <h3 className="lv-h3 lv-ink">{label}</h3>
          <p className="lv-muted text-sm">{meaning}</p>
        </div>
      </div>
      {range ? (
        <>
          <p className="lv-ink mt-5 text-4xl font-extrabold tabular-nums">{rangeText}</p>
          <p className="lv-muted text-sm">practice range on {scale.min}–{scale.max} · {countText}</p>
          <div className="relative mt-4 h-3 w-full overflow-hidden rounded-full" style={{ background: fill }} aria-hidden>
            <div className="lv-bar absolute inset-y-0 rounded-full" style={{ left: `${f(range[0]) * 100}%`, width: `${Math.max(2, (f(range[1]) - f(range[0])) * 100)}%`, background: color }} />
          </div>
        </>
      ) : (
        <div className="mt-5 flex flex-1 items-center gap-3 rounded-2xl p-4" style={{ background: fill }}>
          <Icon.Spark size={22} style={{ color }} />
          <p className="lv-ink text-sm font-semibold">{emptyText}</p>
        </div>
      )}
    </Reveal>
  );
}
