// Task start page: opens an adaptive practice session for the task and routes
// into it. Objective tasks run a 5-question adaptive set; AI tasks run a single
// task at a difficulty chosen from the user's history (and need a subscription).

import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { FreeTimeBanner } from "@/components/FreeTimeBanner";
// The start rule: objective practice is always free (RR-476); the free 48 hours open Writing + Speaking AI; the mock stays Pro. RR-465: shared with "Next item".
import { mayStart } from "@/lib/billing/may-start";
import { hasPaidAccess } from "@/lib/billing/plans";
import { startSession } from "@/lib/det/session";
import { taskBySlug } from "@/lib/det/registry";
import { variantBySlug, variantOf } from "@/lib/det/variants";
import { isAlwaysFree } from "@/lib/det/always-free";
import { prisma } from "@/lib/prisma";
import { SKILL_SUBSCORE, SUBSCORE_LABEL } from "@/lib/det/types";
import { SKILL_STYLE } from "@/lib/det/skill-style";
import { Icon, SkillIcon } from "@/lively/icons";
import { OFFICIAL_FACTS } from "@/lib/det/official-facts";

async function beginAction(formData: FormData) {
  "use server";
  const slug = String(formData.get("slug") ?? "");
  const variant = variantBySlug(slug);
  const def = variant ?? taskBySlug(slug);
  if (!def || !def.live) redirect("/practice");
  const user = await requireUser();
  if (!mayStart(def, user)) redirect("/pricing");
  const id = await startSession({ userId: user.id, mode: "ADAPTIVE", taskType: def.taskType, variant: variant?.variant });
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
  const variant = variantBySlug(task);
  const def = variant ?? taskBySlug(task);
  if (!def || !def.live) notFound();
  // RR-476: a set started in the last day and not finished can be taken up again where it stopped.
  const since = new Date();
  since.setDate(since.getDate() - 1);
  const open = await prisma.detSession.findMany({
    where: { userId: user.id, mode: "ADAPTIVE", taskType: def.taskType, status: "IN_PROGRESS", startedAt: { gte: since } },
    orderBy: { startedAt: "desc" },
    take: 5,
    select: { id: true, currentStep: true, targetCount: true, attempts: { take: 1, select: { item: { select: { payload: true } } } } },
  });
  const unfinished = open.find((s) => variantOf(s.attempts[0]?.item.payload) === (variant?.variant ?? null));

  const subs = def.feedsSubscores.map((s) => SUBSCORE_LABEL[s]).join(" + ");
  const facts = variant ? undefined : OFFICIAL_FACTS[def.taskType];
  const isObjective = def.scoringMode === "DETERMINISTIC";
  const summaryNotRated = isAlwaysFree(def.taskType) && !isObjective && !hasPaidAccess(user);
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
              <p className="lv-chip mt-2 bg-white text-almi-ink">{variant ? variant.retiredLabel : "Extra practice · not part of the 2026 test"}</p>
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
            : def.taskType === "INTERACTIVE_LISTENING"
              ? "one conversation: three sentences to complete, the replies, then a short summary."
              : "one task, scored with honest AI feedback at a level matched to your history."}
        </p>
        <p className="mt-2">
          <span className="font-semibold text-almi-ink">Scoring:</span>{" "}
          {isObjective ? "auto-marked instantly" : def.taskType === "INTERACTIVE_LISTENING" ? (summaryNotRated ? "the sentences and replies are auto-marked; you check your summary against a model one (AI feedback on it is part of Pro)" : "the sentences and replies are auto-marked, and your summary gets AI feedback") : "honest AI trait feedback"}, turned into a practice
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
            Unlock for $15/month
          </a>{" "}
          — the objective Reading and Listening tasks are always free.
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          {unfinished && (
            <Link href={`/practice/session/${unfinished.id}`} className="lv-btn lv-btn-primary">
              Resume (question {Math.min(unfinished.currentStep + 1, unfinished.targetCount)} of {unfinished.targetCount}) <Icon.Arrow size={20} />
            </Link>
          )}
          <form action={beginAction}>
            <input type="hidden" name="slug" value={def.slug} />
            <button type="submit" className={unfinished ? "lv-btn lv-btn-ghost text-[var(--lv-ink)]" : "lv-btn lv-btn-primary"}>
              {unfinished ? "Start new" : "Begin practice"} {unfinished ? null : <Icon.Arrow size={20} />}
            </button>
          </form>
        </div>
      )}

      <p className="text-xs text-almi-text-muted">
        Original to AlmiDET — never copied from Duolingo. Results are a practice estimate, not an
        official Duolingo English Test result.
      </p>
    </div>
  );
}
