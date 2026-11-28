import type { Metadata } from "next";
import Link from "next/link";
import { SUBSCORE_KEYS, SUBSCORE_LABEL, type Range, type SubscoreEstimate } from "@/lib/det/types";
import { overallRange } from "@/lib/det/subscores";
import { formatRange } from "@/lib/det/scale";
import { SKILL_STYLE } from "@/lib/det/skill-style";
import { HOW_THE_DET_WORKS } from "@/lib/det/official-facts";
import { taskCards } from "@/lib/det/task-cards";
import { TaskTabs } from "@/components/det/TaskTabs";
import { SkillLoop } from "@/components/det/SkillLoop";
import { RangeGauge } from "@/components/almi-dashboard/RangeGauge";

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
  { title: "Free audio", detail: "Listening clips are recorded once in advance, so playing them never costs you anything extra." },
] as const;

const STEPS = [
  { n: 1, title: "Practice", detail: "Pick a task type, or let the dashboard suggest your next one." },
  { n: 2, title: "Honest feedback", detail: "Objective tasks are marked at once; writing and speaking get rated against the official criteria." },
  { n: 3, title: "Track your progress", detail: "Your four subscore ranges, a target score and date, and what to practice next." },
] as const;

const PRICING_LINES = [
  "Every task type of the 2026 test, plus two extra speaking practices",
  "Auto-marked reading and listening tasks",
  "AI feedback on writing and speaking against the official criteria",
  "Listening, Speaking, Reading and Writing estimates on the 10–160 scale, shown as ranges",
  "Try free for 48 hours, no card. Then $12/month. Cancel anytime.",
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
    a: "Some of it. Read and Select adapts word by word, practice sets move between easier and harder items, and Interactive Speaking picks an easier or harder follow-up question. This is our own practice logic; it does not reproduce Duolingo's scoring engine.",
  },
  {
    q: "Is my AlmiDET score my real DET result?",
    a: "No. It's a practice estimate to guide your prep. Your real score comes only from an official Duolingo English Test.",
  },
  {
    q: "How much does AlmiDET cost?",
    a: "Try free for 48 hours, no card. Then $12/month. Cancel anytime. No hidden fees.",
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

function DashboardPicture() {
  return (
    <div className="relative mx-auto w-full max-w-sm">
      <div className="rounded-3xl border border-almi-bg-peach bg-almi-paper p-5 shadow-xl">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-wider text-almi-text-muted">Your AlmiDET dashboard</p>
          <span className="rounded-full bg-almi-ink px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-almi-on-dark">Example</span>
        </div>
        <div className="mt-2 text-almi-ink">
          <RangeGauge
            min={10}
            max={160}
            range={EXAMPLE_OVERALL}
            bandColor="var(--color-almi-accent)"
            title={`Example overall practice range ${EXAMPLE_OVERALL ? formatRange(EXAMPLE_OVERALL) : ""}`}
            centerText={EXAMPLE_OVERALL ? formatRange(EXAMPLE_OVERALL) : "—"}
            caption="Example overall range · 10–160"
          />
        </div>
        <ul className="mt-3 grid grid-cols-2 gap-2">
          {SUBSCORE_KEYS.map((k) => {
            const st = SKILL_STYLE[k];
            return (
              <li key={k} className={`rounded-xl ${st.bg} px-3 py-2.5`}>
                <p className={`text-xs font-semibold ${st.ink}`}>
                  <span aria-hidden className="mr-1 font-bold">{st.letter}</span>
                  {SUBSCORE_LABEL[k]}
                </p>
                <p className={`mt-0.5 text-lg font-bold tabular-nums ${st.ink}`}>{formatRange(EXAMPLE[k]!)}</p>
              </li>
            );
          })}
        </ul>
      </div>
      <p className="mt-2 text-center text-xs text-almi-text-muted">Example only — not a real learner and not a real score.</p>
    </div>
  );
}

export default function Home() {
  const cards = taskCards();
  return (
    <div className="flex flex-1 flex-col overflow-x-hidden bg-almi-bg text-almi-text">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-almi-bg via-almi-bg to-almi-bg-peach px-6 pt-14 pb-16 sm:pt-20 sm:pb-20">
        <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 z-0 h-80 w-80 rounded-full bg-almi-accent/20 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-16 -left-16 z-0 h-72 w-72 rounded-full bg-skill-listening blur-3xl" />
        <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2">
          <div className="min-w-0">
            <p className="text-sm font-bold uppercase tracking-widest text-almi-accent-deep">AlmiDET · Duolingo English Test practice</p>
            <h1 className="mt-4 text-balance text-4xl font-semibold leading-[1.1] text-almi-ink sm:text-5xl">
              <span className="text-almi-accent-deep">Honest</span> DET practice for{" "}
              <SkillLoop className="whitespace-nowrap underline decoration-almi-accent decoration-4 underline-offset-8" />.
            </h1>
            <p className="mt-5 text-lg text-almi-text">
              Original practice in the 2026 task shapes, with an honest range for each of the four subscores —
              Listening, Speaking, Reading and Writing — on the real 10–160 scale. So you know what to work on next.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/signup"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-almi-coral px-7 py-3 text-base font-semibold text-almi-ink hover:bg-almi-coral-deep focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-almi-coral/30"
              >
                Start practicing free
              </Link>
              <Link href="/login" className="text-sm font-medium text-almi-coral hover:underline">
                Already have an account? Log in →
              </Link>
            </div>
            <p className="mt-4 text-sm text-almi-text-muted">
              Try free for 48 hours, no card. Then $12/month · Cancel anytime · Original material, never copied from Duolingo · Part of the AlmiWorld family
            </p>
          </div>
          <DashboardPicture />
        </div>
      </section>

      {/* How the DET works (DET-17) */}
      <section aria-labelledby="det-works" className="border-t border-almi-bg-peach bg-almi-paper px-6 py-16">
        <div className="mx-auto max-w-5xl">
          <h2 id="det-works" className="text-center text-3xl font-semibold text-almi-ink">How the DET works</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-base text-almi-text">
            {HOW_THE_DET_WORKS.totalLabel}, taken online, in three parts.
          </p>
          <ol className="mt-10 grid gap-4 sm:grid-cols-3">
            {HOW_THE_DET_WORKS.steps.map((s, i) => (
              <li key={s.label} className="rounded-2xl border border-almi-bg-peach bg-almi-bg p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-almi-accent-deep">Part {i + 1}</p>
                <p className="mt-1 text-2xl font-bold text-almi-ink">
                  {i === 0 ? "" : "About "}
                  {s.minutes} min
                </p>
                <p className="mt-1 text-sm font-semibold text-almi-ink">{s.label}</p>
                <p className="mt-1 text-sm text-almi-text">{s.detail}</p>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-center text-sm text-almi-text">
            You get an overall score and four subscores — Listening, Speaking, Reading and Writing — each from 10 to 160.
          </p>
        </div>
      </section>

      {/* Task types as tabs by skill */}
      <section aria-labelledby="tasks" className="px-6 py-16">
        <div className="mx-auto max-w-5xl">
          <h2 id="tasks" className="text-center text-3xl font-semibold text-almi-ink">Practice every task type</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-base text-almi-text">
            Grouped by skill, with the official time, preparation time and number per test for each.
          </p>
          <div className="mt-8">
            <TaskTabs cards={cards} />
          </div>
        </div>
      </section>

      {/* How AlmiDET works */}
      <section aria-labelledby="almidet-works" className="border-t border-almi-bg-peach bg-almi-bg-peach/40 px-6 py-16">
        <div className="mx-auto max-w-5xl">
          <h2 id="almidet-works" className="text-center text-3xl font-semibold text-almi-ink">How AlmiDET works</h2>
          <ol className="relative mt-10 grid gap-6 sm:grid-cols-3">
            <li aria-hidden className="pointer-events-none absolute left-[16.6%] right-[16.6%] top-6 hidden border-t-2 border-dashed border-almi-accent/60 sm:block" />
            {STEPS.map((s) => (
              <li key={s.n} className="relative text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-almi-accent text-lg font-bold text-almi-ink">{s.n}</span>
                <h3 className="mt-3 text-lg font-semibold text-almi-ink">{s.title}</h3>
                <p className="mt-1 text-sm text-almi-text">{s.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* True benefits */}
      <section aria-labelledby="benefits" className="px-6 py-16">
        <div className="mx-auto max-w-4xl">
          <h2 id="benefits" className="text-center text-3xl font-semibold text-almi-ink">What you get</h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2">
            {BENEFITS.map((p) => (
              <li key={p.title} className="flex items-start gap-3 rounded-2xl border border-almi-bg-peach bg-almi-paper p-5">
                <span aria-hidden className="mt-0.5 flex-shrink-0 select-none font-bold text-almi-teal">✓</span>
                <p className="text-sm text-almi-text">
                  <span className="font-semibold text-almi-ink">{p.title}</span>
                  {" — "}
                  {p.detail}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Pricing */}
      <section className="border-t border-almi-bg-peach bg-almi-paper px-6 py-16">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-semibold text-almi-ink">Simple, honest pricing</h2>
          <p className="mt-3 text-xl font-semibold text-almi-ink">Try free for 48 hours, no card. Then $12/month. Cancel anytime.</p>
          <ul className="mx-auto mt-6 max-w-xl space-y-2 text-left text-sm text-almi-text">
            {PRICING_LINES.map((line) => (
              <li key={line} className="flex items-start gap-2">
                <span aria-hidden className="mt-0.5 flex-shrink-0 select-none font-bold text-almi-teal">✓</span>
                <span>{line}</span>
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <Link
              href="/signup"
              className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-almi-coral px-7 py-3 text-base font-semibold text-almi-ink hover:bg-almi-coral-deep"
            >
              Start practicing free
            </Link>
          </div>
          <p className="mt-4 text-sm text-almi-text-muted">
            <Link href="/pricing" className="underline hover:text-almi-ink">See full pricing</Link>
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="px-6 py-16">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-center text-3xl font-semibold text-almi-ink">Common questions</h2>
          <dl className="mt-10 space-y-6">
            {FAQ.map((f) => (
              <div key={f.q} className="rounded-2xl border border-almi-bg-peach bg-almi-paper p-6">
                <dt className="text-lg font-semibold text-almi-ink">{f.q}</dt>
                <dd className="mt-2 text-sm text-almi-text">{f.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-t border-almi-bg-peach bg-almi-paper px-6 py-16">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold text-almi-ink">Practice honestly. Walk in ready.</h2>
          <p className="mt-3 text-base text-almi-text">
            The 2026 task types, honest subscore ranges, original material. Try free for 48 hours, no card. Then $12/month.
          </p>
          <div className="mt-8">
            <Link
              href="/signup"
              className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-almi-coral px-7 py-3 text-base font-semibold text-almi-ink hover:bg-almi-coral-deep"
            >
              Start practicing free
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
