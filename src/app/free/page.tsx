// RR-476 · free objective practice with no account (the owner's rule: src/lib/det/always-free.ts). A list of the six tasks; each opens on
// its own page. No learner data is read here, so the page is served from the cache.

import type { Metadata } from "next";
import Link from "next/link";
import { ALWAYS_FREE_IN_ORDER } from "@/lib/det/always-free";
import { DET_TASKS } from "@/lib/det/registry";
import { OFFICIAL_FACTS } from "@/lib/det/official-facts";
import { SKILL_SUBSCORE, SUBSCORE_LABEL } from "@/lib/det/types";
import { SKILL_STYLE } from "@/lib/det/skill-style";
import { liveCounts } from "@/lib/det/live-counts";
import { Icon, SkillIcon } from "@/lively/icons";
import { BySignIn } from "@/components/BySignIn";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Free DET practice, no account needed",
  description:
    "Practice the objective Duolingo English Test tasks for free, with no account: Read and Select, Fill in the Blanks, Read and Complete, Listen and Type, Interactive Reading and Interactive Listening. Official times, marked at once.",
  alternates: { canonical: "/free" },
};

export default async function FreePracticePage() {
  const counts = await liveCounts();
  return (
    <main className="flex-1 px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <p className="lv-eyebrow lv-accent-text">Free practice</p>
        <h1 className="lv-h1 lv-ink mt-2">Practice now, no account needed</h1>
        <p className="lv-lead lv-muted mt-4 max-w-2xl">
          Every objective Reading and Listening task is free, always. Official times, marked the moment you finish, with the right answers.
        </p>
        <ul className="mt-8 grid gap-4 md:grid-cols-2">
          {ALWAYS_FREE_IN_ORDER.map((t) => {
            const d = DET_TASKS[t];
            const k = SKILL_SUBSCORE[d.skill];
            const n = counts?.bySlug[d.slug];
            const facts = OFFICIAL_FACTS[t];
            return (
              <li key={t} className="lv-card lv-lift flex flex-col p-6">
                <h2 className="flex items-center gap-3 text-xl font-extrabold text-almi-ink">
                  <SkillIcon skill={k} color={`var(--lv-skill-${k})`} size={44} />
                  {d.label}
                </h2>
                <p className="mt-3 flex-1 text-base text-almi-text">{d.blurb}</p>
                <p className={`mt-4 rounded-2xl ${SKILL_STYLE[k].bg} px-4 py-3 text-sm font-semibold ${SKILL_STYLE[k].ink}`}>
                  {SUBSCORE_LABEL[k]}
                  {facts ? ` · ${facts.time}` : ""}
                  {n ? ` · ${n} items` : ""}
                </p>
                <Link href={`/free/${d.slug}`} prefetch={false} className="lv-btn lv-btn-primary lv-btn-sm mt-5 self-start">
                  Practice free <Icon.Arrow size={18} />
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="mt-10 rounded-[1.5rem] p-6" style={{ background: "var(--lv-soft)" }}>
          <h2 className="lv-h3 lv-ink">Writing and speaking</h2>
          <p className="lv-muted mt-2 max-w-2xl text-base">
            <BySignIn
              signedOut={
                <>
                  Those tasks are rated by AI, so they need an account. Try free for 48 hours, no card: 1 Writing and 1 Speaking task with AI scoring.
                  An account also keeps your results and gives you longer sets that adjust to your level.
                </>
              }
              signedIn="Those tasks are rated by AI. Open them from your practice page, where your results are kept and the sets adjust to your level."
            />
          </p>
          <BySignIn
            signedOut={<Link href="/signup" className="lv-btn lv-btn-primary mt-4">Create a free account <Icon.Arrow size={20} /></Link>}
            signedIn={<Link href="/practice" className="lv-btn lv-btn-primary mt-4">Go to your practice <Icon.Arrow size={20} /></Link>}
          />
        </div>
        <p className="mt-6 text-xs text-almi-text-muted">
          Original to AlmiDET, never copied from Duolingo. Without an account nothing is saved on our side; a cookie in your browser keeps the item you have open.
        </p>
      </div>
    </main>
  );
}
