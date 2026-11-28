// Task start page: opens an adaptive practice session for the task and routes
// into it. Objective tasks run a 5-question adaptive set; AI tasks run a single
// task at a difficulty chosen from the user's history (and need a subscription).

import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { hasPaidAccess } from "@/lib/billing/plans";
import { hasPracticeAccess } from "@/lib/billing/free-access";
import { FreeTimeBanner } from "@/components/FreeTimeBanner";
import type { DetSkill } from "@/lib/det/types";

/** RR-397: inside the free 48 hours from sign-up (no card), the AI-rated Writing and Speaking tasks open too; the submit
 *  routes hold them to 1 AI-scored Writing + 1 AI-scored Speaking (aiGate). Interactive Listening and the mock stay Pro. */
const OPEN_IN_FREE_48: DetSkill[] = ["WRITING", "SPEAKING"];
function mayStart(def: { scoringMode: string; skill: DetSkill }, user: Parameters<typeof hasPracticeAccess>[0]): boolean {
  if (def.scoringMode !== "AI") return true;
  return OPEN_IN_FREE_48.includes(def.skill) ? hasPracticeAccess(user) : hasPaidAccess(user);
}
import { startSession } from "@/lib/det/session";
import { taskBySlug } from "@/lib/det/registry";
import { SKILL_SUBSCORE, SUBSCORE_LABEL } from "@/lib/det/types";
import { SKILL_STYLE } from "@/lib/det/skill-style";
import { Icon, SkillIcon } from "@/lively/icons";
import { OFFICIAL_FACTS } from "@/lib/det/official-facts";

async function beginAction(formData: FormData) {
  "use server";
  const slug = String(formData.get("slug") ?? "");
  const def = taskBySlug(slug);
  if (!def || !def.live) redirect("/practice");
  const user = await requireUser();
  if (!mayStart(def, user)) redirect("/pricing");
  const id = await startSession({ userId: user.id, mode: "ADAPTIVE", taskType: def.taskType });
  if (!id) redirect(`/practice/${def.slug}?empty=1`);
  redirect(`/practice/session/${id}`);
}

export default async function TaskStartPage({
  params,
  searchParams,
}: {
  params: Promise<{ task: string }>;
  searchParams: Promise<{ empty?: string }>;
}) {
  const user = await requireUser();
  const { task } = await params;
  const { empty } = await searchParams;
  const def = taskBySlug(task);
  if (!def || !def.live) notFound();

  const subs = def.feedsSubscores.map((s) => SUBSCORE_LABEL[s]).join(" + ");
  const facts = OFFICIAL_FACTS[def.taskType];
  const isObjective = def.scoringMode === "DETERMINISTIC";
  const needsPaid = !mayStart(def, user);
  const skillKey = SKILL_SUBSCORE[def.skill];
  const aiKind = def.skill === "WRITING" ? "WRITING" : def.skill === "SPEAKING" ? "SPEAKING" : undefined;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* RR-421: a banner in the skill's own colour, with its big icon */}
      <section className={`relative overflow-hidden rounded-[1.75rem] ${SKILL_STYLE[skillKey].bg} px-6 py-8 sm:px-9`}>
        <svg aria-hidden className="pointer-events-none absolute -right-8 -top-10 h-48 w-48 opacity-40" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="50" fill="white" />
        </svg>
        <div className="relative flex flex-wrap items-center gap-5">
          <span className="rounded-full bg-white p-2 shadow-md"><SkillIcon skill={skillKey} color={`var(--lv-skill-${skillKey})`} size={72} /></span>
          <div className="min-w-0 flex-1">
            <p className={`lv-eyebrow ${SKILL_STYLE[skillKey].ink}`}>AlmiDET practice · {SUBSCORE_LABEL[skillKey]}</p>
            <h1 className={`lv-h2 mt-1 ${SKILL_STYLE[skillKey].ink}`}>{def.label}</h1>
            {def.extraPractice && (
              <p className="lv-chip mt-2 bg-white text-almi-ink">Extra practice · not part of the 2026 test</p>
            )}
          </div>
        </div>
        <p className="relative mt-5 max-w-2xl text-lg text-almi-ink">{def.blurb}</p>
      </section>

      {facts && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="In the real test (DET Question Guide 2026)">
          {[
            ["Time", facts.time, <Icon.Clock key="t" size={22} />],
            ["Preparation", facts.prep, <Icon.Pencil key="p" size={22} />],
            ["In one test", facts.perTest, <Icon.Layers key="n" size={22} />],
            ["Subscore", facts.subscore, <Icon.Chart key="s" size={22} />],
          ].map(([k, v, icon]) => (
            <li key={String(k)} className="lv-card p-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: "var(--lv-soft)", color: "var(--lv-brand-ink)" }}>{icon}</span>
              <p className="lv-muted mt-2 text-xs font-bold uppercase tracking-wider">{k}</p>
              <p className="lv-ink text-base font-extrabold">{v}</p>
            </li>
          ))}
        </ul>
      )}

      <div className="lv-card p-6 text-base text-almi-text">
        <p>
          <span className="font-semibold text-almi-ink">Format:</span>{" "}
          {isObjective
            ? def.taskType === "READ_AND_SELECT"
              ? "one run of 15–18 words, one at a time — the words get harder or easier as you answer."
              : "a 5-question adaptive set — questions adjust to your level as you go."
            : "one task, scored with honest AI feedback at a level matched to your history."}
        </p>
        <p className="mt-2">
          <span className="font-semibold text-almi-ink">Scoring:</span>{" "}
          {isObjective ? "auto-marked instantly" : "honest AI trait feedback"}, turned into a practice
          range. Informs your {subs} subscore on the 10–160 scale.
        </p>
        {facts && (
          <p className="mt-2">
            <span className="font-semibold text-almi-ink">In the real test:</span> {facts.time}; preparation {facts.prep.toLowerCase()};{" "}
            {facts.perTest} per test; counts toward {facts.subscore}. <span className="text-almi-text-muted">(DET Question Guide 2026)</span>
          </p>
        )}
      </div>

      {empty && (
        <p className="rounded-xl border border-almi-coral/40 bg-almi-coral/5 px-4 py-3 text-sm text-almi-coral-deep">
          No practice items are seeded for this task yet.
        </p>
      )}

      {!isObjective && aiKind && <FreeTimeBanner user={user} ai={aiKind} />}

      {needsPaid ? (
        <div className="rounded-xl border border-almi-accent/40 bg-almi-accent/10 px-4 py-3 text-sm text-almi-ink">
          AI feedback on this task is part of AlmiDET Pro.{" "}
          <a href="/pricing" className="font-semibold underline">
            Unlock for $12/month
          </a>{" "}
          — objective tasks (Read and Select, Listen and Type) are free.
        </div>
      ) : (
        <form action={beginAction}>
          <input type="hidden" name="slug" value={def.slug} />
          <button type="submit" className="lv-btn lv-btn-primary">
            Begin practice <Icon.Arrow size={20} />
          </button>
        </form>
      )}

      <p className="text-xs text-almi-text-muted">
        Original to AlmiDET — never copied from Duolingo. Results are a practice estimate, not an
        official Duolingo English Test result.
      </p>
    </div>
  );
}
