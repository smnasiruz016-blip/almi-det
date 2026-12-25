import type { Metadata } from "next";
import Link from "next/link";
import { SUBSCORE_KEYS, SUBSCORE_LABEL, type Range, type SubscoreEstimate } from "@/lib/det/types";
import { overallRange } from "@/lib/det/subscores";
import { formatRange } from "@/lib/det/scale";
import { SKILL_STYLE } from "@/lib/det/skill-style";
import { HOW_THE_DET_WORKS } from "@/lib/det/official-facts";
import { taskCards } from "@/lib/det/task-cards";
import { FREE_PART_LINE } from "@/lib/billing/free-part";
import { TaskTabs } from "@/components/det/TaskTabs";
import { SignedOutOnly } from "@/components/SignedOutOnly";
import { BySignIn } from "@/components/BySignIn";
import { liveCounts } from "@/lib/det/live-counts";
import { isAlwaysFree } from "@/lib/det/always-free";
// RR-421: the lively kit
import { LiveGauge } from "@/lively/LiveGauge";
import { Reveal } from "@/lively/Reveal";
import { Icon, SkillIcon } from "@/lively/icons";
import { BenefitCard, CtaLink, HeroBlock, Section, Steps } from "@/lively/blocks";
import { RotatingWord } from "@/lively/client";

// Homepage self-brands. `absolute` opts out of the root layout's title
// template so the brand appears exactly once.
// RR-419 (DET-14): the four subscores are Listening, Speaking, Reading and Writing.
export const metadata: Metadata = {
  title: {
    absolute: "DET Practice — Listening, Speaking, Reading, Writing (10–160) | AlmiDET",
  },
  description:
    "Duolingo English Test practice in the 2026 task shapes, with honest ranges for the four subscores — Listening, Speaking, Reading and Writing — on the 10–160 scale. Never inflated.",
  openGraph: {
    title: "AlmiDET — honest Duolingo English Test practice",
    description:
      "Original practice in the 2026 DET task shapes, with honest Listening, Speaking, Reading and Writing ranges on the 10–160 scale.",
  },
};

// True benefits only (design addendum): nothing here that AlmiDET cannot show.
const BENEFITS = [
  { title: "Original material", detail: "Every passage, word list, prompt and conversation is written by AlmiDET. Nothing is copied from Duolingo." },
  { title: "Honest ranges", detail: "Each subscore is a practice range on the 10–160 scale. We never turn practice into one exact number." },
  { title: "The 2026 task shapes", detail: "Task types follow the DET Question Guide (2026): the same steps, times and order, in our own content." },
  { title: "Model answers at 3 levels", detail: "Writing tasks show an AlmiDET model answer at about 130+, 110 and 85 after you submit, so you can see the difference." },
  { title: "Free audio", detail: "Listening clips are made once in advance with computer voices, so playing them never costs you anything extra." },
] as const;

const STEPS = [
  { n: 1, title: "Practice", detail: "Start a Reading or Listening task at once, no account needed, or sign up and let the dashboard suggest your next one." },
  { n: 2, title: "Honest feedback", detail: "Objective tasks are marked at once; writing and speaking get rated against the official criteria." },
  { n: 3, title: "Track your progress", detail: "Your four subscore ranges, a target score and date, and what to practice next." },
] as const;

// RR-495 A4: a signed-in learner's 48 hours began when the account was made (src/lib/billing/taste.ts), so they are never offered them.
const TASTE_LINE = "Try free for 48 hours, no card. Then $15/month. Cancel anytime.";
const PRICE_SIGNED_IN = "$15/month unlocks the AI feedback and the timed mocks. Cancel anytime.";
const COST_SIGNED_IN =
  "The objective Reading and Listening tasks are free. Everything else is $15/month. Cancel anytime. No hidden fees.";

const PRICING_LINES = [
  "Every task type of the 2026 test, plus extra practice in older formats",
  "A full mock with the official number of each task, and a report with the overall score and eight subscores as ranges",
  "AI feedback on writing and speaking against the official criteria",
  "Listening, Speaking, Reading and Writing estimates on the 10–160 scale, shown as ranges",
  FREE_PART_LINE, // RR-460: the free part, worded from what the code does (src/lib/billing/free-part.ts)
  TASTE_LINE,
] as const;

const FAQ = [
  {
    q: "How is the Duolingo English Test scored?",
    a: "You get an overall score and four subscores — Listening, Speaking, Reading and Writing — each from 10 to 160. The overall is the average of the four; an average that falls between two scores is rounded up to the next score ending in 0 or 5. AlmiDET estimates each subscore from your practice and shows it as a range.",
  },
  {
    q: "Do you show an overall score?",
    a: "Only as a range, and only once you have practiced all four skills. We apply the official rule (average of the four, rounded up to the next 0 or 5) to each end of your four ranges. Practice tasks are not the adaptive real test, so we never present one exact number.",
  },
  {
    q: "Are the Writing Sample and Speaking Sample scored?",
    a: "Yes. In the real test both are scored — with the writing and the speaking criteria — and they are also sent to the schools you share your results with. AlmiDET rates them the same way for practice.",
  },
  {
    q: "Is AlmiDET practice copied from Duolingo?",
    a: "No. Every task — passages, word lists, prompts and conversations — is original, written to match the official task shapes. We never copy or reproduce Duolingo's material.",
  },
  {
    q: "Is the Duolingo English Test accepted everywhere?",
    a: "It is widely accepted for university admission. It is often NOT accepted for visa or immigration English proof — those usually require IELTS or PTE. Always check what your specific university and visa route require.",
  },
  {
    q: "Is the practice adaptive?",
    a: "Some of it. Read and Select adapts word by word, practice sets and runs of the same task in a mock move between easier and harder items, and Interactive Speaking chooses its next question from what you just said. This is our own practice logic; it does not reproduce Duolingo's scoring engine.",
  },
  {
    q: "Is my AlmiDET score my real DET result?",
    a: "No. It's a practice estimate to guide your prep. Your real score comes only from an official Duolingo English Test.",
  },
  {
    q: "Are Read Aloud and Listen, Then Speak still in the test?",
    a: "No. Duolingo removed both on July 1, 2025 and added Interactive Speaking. AlmiDET keeps them only as extra practice, clearly marked, and never puts them in a mock.",
  },
  {
    q: "What is free?",
    a: FREE_PART_LINE,
  },
  {
    q: "How much does AlmiDET cost?",
    a: "The objective Reading and Listening tasks are free, with no account. For everything else: try free for 48 hours, no card. Then $15/month. Cancel anytime. No hidden fees.",
  },
] as const;

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

// Illustrative example — clearly labelled, never a real user, never a real DET score.
// The overall is computed from these four ranges with the official rule, so even the example is honest arithmetic.
const EXAMPLE: SubscoreEstimate = {
  listening: [95, 115] as Range,
  speaking: [85, 105] as Range,
  reading: [100, 120] as Range,
  writing: [90, 110] as Range,
};
const EXAMPLE_OVERALL = overallRange(EXAMPLE);

const SKILL_ICON_KEY = { listening: "listening", speaking: "speaking", reading: "reading", writing: "writing" } as const;
const SKILL_COLOR: Record<(typeof SUBSCORE_KEYS)[number], string> = {
  listening: "var(--lv-skill-listening)",
  speaking: "var(--lv-skill-speaking)",
  reading: "var(--lv-skill-reading)",
  writing: "var(--lv-skill-writing)",
};

/** RR-421 · the hero illustration: our OWN dashboard (gauge + four skill tiles), clearly labelled "Example". */
function DashboardPicture() {
  return (
    <div className="relative mx-auto w-full max-w-md">
      <svg aria-hidden className="pointer-events-none absolute -left-6 -top-8 h-20 w-20" viewBox="0 0 80 80">
        <path d="M40 4l6 24 24 6-24 6-6 24-6-24-24-6 24-6z" fill="var(--lv-brand)" />
      </svg>
      <svg aria-hidden className="pointer-events-none absolute -bottom-6 -right-4 h-16 w-28" viewBox="0 0 112 64">
        {[8, 24, 40, 56, 72, 88, 104].map((x, i) => (
          <rect key={x} x={x - 3} y={32 - [10, 22, 30, 18, 26, 14, 8][i]} width="6" height={[10, 22, 30, 18, 26, 14, 8][i] * 2} rx="3" fill="var(--lv-brand)" opacity="0.8" />
        ))}
      </svg>
      <div className="relative rotate-[-1.5deg] rounded-[1.75rem] bg-white p-6 text-[var(--lv-ink)] shadow-2xl">
        <div className="flex items-center justify-between">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--lv-text-muted)]">Your AlmiDET dashboard</p>
          <span className="rounded-full px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide" style={{ background: "var(--lv-deep)", color: "var(--lv-on-deep)" }}>Example</span>
        </div>
        <LiveGauge
          min={10}
          max={160}
          range={EXAMPLE_OVERALL}
          title={`Example overall practice range ${EXAMPLE_OVERALL ? formatRange(EXAMPLE_OVERALL) : ""}`}
          centerText={EXAMPLE_OVERALL ? formatRange(EXAMPLE_OVERALL) : "—"}
          caption="Example overall range · 10–160"
          className="mt-2"
        />
        <ul className="mt-4 grid grid-cols-2 gap-2.5">
          {SUBSCORE_KEYS.map((k) => {
            const st = SKILL_STYLE[k];
            return (
              <li key={k} className={`flex items-center gap-2 rounded-2xl ${st.bg} px-3 py-2.5`}>
                <SkillIcon skill={SKILL_ICON_KEY[k]} color={SKILL_COLOR[k]} size={36} />
                <div className="min-w-0">
                  <p className={`text-xs font-bold ${st.ink}`}>{SUBSCORE_LABEL[k]}</p>
                  <p className={`text-lg font-extrabold tabular-nums ${st.ink}`}>{formatRange(EXAMPLE[k]!)}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      <p className="lv-muted mt-4 text-center text-sm">Example only: not a real learner and not a real score.</p>
    </div>
  );
}

const STEP_ICONS = [<Icon.Play key="p" size={30} />, <Icon.Spark key="s" size={30} />, <Icon.Chart key="c" size={30} />];
const BENEFIT_ICONS = [<Icon.Pencil key="a" size={24} />, <Icon.Shield key="b" size={24} />, <Icon.Layers key="c" size={24} />, <Icon.Check key="d" size={24} />, <Icon.Wave key="e" size={24} />];
const PART_ICONS = [<Icon.Clock key="a" size={26} />, <Icon.Layers key="b" size={26} />, <Icon.Pencil key="c" size={26} />];

export const revalidate = 3600; // RR-476: the item counts come from the database (src/lib/det/live-counts.ts)

export default async function Home() {
  const counts = await liveCounts();
  const cards = taskCards((d) => (isAlwaysFree(d.taskType) ? "Free, no account needed" : undefined), {
    counts: counts?.bySlug,
    hrefFor: (d) => (isAlwaysFree(d.taskType) ? `/free/${d.slug}` : undefined),
  });
  return (
    <main className="flex flex-1 flex-col overflow-x-hidden">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <HeroBlock
        eyebrow="AlmiDET · Duolingo English Test practice"
        title={
          <>
            <span className="lv-accent-text">Honest</span> DET practice for{" "}
            <RotatingWord words={["Listening", "Speaking", "Reading", "Writing"]} still="all four skills" label="Listening, Speaking, Reading and Writing" className="whitespace-nowrap underline decoration-[var(--lv-brand)] decoration-[6px] underline-offset-[10px]" />.
          </>
        }
        lead="Original practice in the 2026 task shapes, with an honest range for each of the four subscores — Listening, Speaking, Reading and Writing — on the real 10–160 scale. So you know what to work on next."
        actions={
          <>
            <CtaLink href="/free">Practice now, no account</CtaLink>
            <SignedOutOnly>
              <Link href="/login" className="text-base font-bold underline decoration-2 underline-offset-4 hover:text-[var(--lv-brand)]">Already have an account? Log in</Link>
            </SignedOutOnly>
          </>
        }
        note={
          <BySignIn
            signedOut="Reading and Listening tasks always free. AI feedback: try free for 48 hours, no card. Then $15/month · Cancel anytime · Original material, never copied from Duolingo · Part of the AlmiWorld family"
            signedIn="Reading and Listening tasks always free. AI feedback and the timed mocks: $15/month · Cancel anytime · Original material, never copied from Duolingo · Part of the AlmiWorld family"
          />
        }
        art={<DashboardPicture />}
      />

      {/* The four skills, one big icon each */}
      <section aria-label="The four skills" className="lv-tone-paper px-6 py-12">
        <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-4 lg:grid-cols-4">
          {SUBSCORE_KEYS.map((k, i) => (
            <Reveal as="li" key={k} delay={i * 90} className={`lv-lift flex items-center gap-3 rounded-[1.5rem] ${SKILL_STYLE[k].bg} p-4 sm:p-5`}>
              <SkillIcon skill={SKILL_ICON_KEY[k]} color={SKILL_COLOR[k]} size={56} />
              <div className="min-w-0">
                <p className={`text-lg font-extrabold ${SKILL_STYLE[k].ink}`}>{SUBSCORE_LABEL[k]}</p>
                <p className={`text-xs font-semibold ${SKILL_STYLE[k].ink}`}>10–160 subscore</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* How the DET works (DET-17) */}
      <Section tone="soft" id="det-works" eyebrow="The test" title="How the DET works" intro={`${HOW_THE_DET_WORKS.totalLabel}, taken online, in three parts.`}>
        <ol className="grid gap-5 sm:grid-cols-3">
          {HOW_THE_DET_WORKS.steps.map((s, i) => (
            <Reveal as="li" key={s.label} delay={i * 110} className="lv-card lv-lift p-6">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl" style={{ background: "var(--lv-deep)", color: "var(--lv-brand)" }}>{PART_ICONS[i]}</span>
              <p className="lv-eyebrow lv-accent-text mt-4">Part {i + 1}</p>
              <p className="lv-ink mt-1 text-4xl font-extrabold">
                {i === 0 ? "" : "About "}
                {s.minutes} min
              </p>
              <p className="lv-ink mt-2 text-base font-bold">{s.label}</p>
              <p className="lv-muted mt-1 text-base">{s.detail}</p>
            </Reveal>
          ))}
        </ol>
        <p className="lv-muted mt-8 text-center text-base">
          You get an overall score and four subscores — Listening, Speaking, Reading and Writing — each from 10 to 160.
        </p>
      </Section>

      {/* Task types as sliding tabs by skill */}
      <Section tone="paper" id="tasks" eyebrow="Every task type" title="Practice every task type" intro={`Grouped by skill, with the official time, preparation time and number per test for each.${counts ? ` ${counts.total.toLocaleString("en-US")} original items are live today.` : ""}`}>
        <TaskTabs cards={cards} />
      </Section>

      {/* How AlmiDET works */}
      <Section tone="soft" id="almidet-works" eyebrow="Three steps" title="How AlmiDET works">
        <Steps steps={STEPS.map((s, i) => ({ title: s.title, detail: s.detail, icon: STEP_ICONS[i] }))} />
      </Section>

      {/* True benefits */}
      <Section tone="paper" id="benefits" eyebrow="Only what is true" title="What you get" width="max-w-5xl">
        <ul className="grid gap-5 sm:grid-cols-2">
          {BENEFITS.map((p, i) => (
            <BenefitCard key={p.title} icon={BENEFIT_ICONS[i]} title={p.title} detail={p.detail} delay={(i % 2) * 100} />
          ))}
        </ul>
      </Section>

      {/* Pricing: a strong block */}
      <section aria-labelledby="pricing-h" className="lv-section lv-tone-deep">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="lv-eyebrow lv-accent-text">Pricing</p>
          <h2 id="pricing-h" className="lv-h2 mt-2">Simple, honest pricing</h2>
          <p className="mt-4 text-2xl font-extrabold"><BySignIn signedOut={TASTE_LINE} signedIn={PRICE_SIGNED_IN} /></p>
          <ul className="mx-auto mt-8 max-w-xl space-y-3 text-left text-base">
            {PRICING_LINES.map((line) => (
              <li key={line} className="flex items-start gap-3">
                <Icon.Check size={22} className="mt-0.5 flex-shrink-0" style={{ color: "var(--lv-brand)" }} />
                <span className="lv-muted">{line === TASTE_LINE ? <BySignIn signedOut={line} signedIn={PRICE_SIGNED_IN} /> : line}</span>
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <BySignIn signedOut={<CtaLink href="/signup">Start practicing free</CtaLink>} signedIn={<CtaLink href="/practice">Go to your practice</CtaLink>} />
            <Link href="/pricing" className="text-base font-bold underline decoration-2 underline-offset-4 hover:text-[var(--lv-brand)]">See full pricing</Link>
          </div>
        </Reveal>
      </section>

      {/* FAQ */}
      <Section tone="soft" id="faq" eyebrow="Questions" title="Common questions" width="max-w-3xl">
        <dl className="space-y-4">
          {FAQ.map((f) => (
            <Reveal key={f.q} className="lv-card p-6">
              <dt className="lv-h3 lv-ink">{f.q}</dt>
              <dd className="lv-muted mt-2 text-base">{f.q === "How much does AlmiDET cost?" ? <BySignIn signedOut={f.a} signedIn={COST_SIGNED_IN} /> : f.a}</dd>
            </Reveal>
          ))}
        </dl>
      </Section>

      {/* Final CTA: the brand block */}
      <section aria-labelledby="final-h" className="lv-section lv-tone-brand">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 id="final-h" className="lv-h2">Practice honestly. Walk in ready.</h2>
          <p className="lv-lead mt-4">The 2026 task types, honest subscore ranges, original material. Reading and Listening tasks are always free;{" "}
            <BySignIn signedOut="AI feedback is free to try for 48 hours, no card." signedIn="AI feedback and the timed mocks are $15/month." />
          </p>
          <div className="mt-9">
            <BySignIn
              signedOut={
                <Link href="/signup" className="lv-btn" style={{ background: "var(--lv-deep)", color: "var(--lv-on-deep)" }}>
                  Start practicing free <Icon.Arrow size={20} />
                </Link>
              }
              signedIn={
                <Link href="/practice" className="lv-btn" style={{ background: "var(--lv-deep)", color: "var(--lv-on-deep)" }}>
                  Go to your practice <Icon.Arrow size={20} />
                </Link>
              }
            />
          </div>
        </Reveal>
      </section>
    </main>
  );
}
