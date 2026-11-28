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
import { SUBSCORE_LABEL } from "@/lib/det/types";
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
  const aiKind = def.skill === "WRITING" ? "WRITING" : def.skill === "SPEAKING" ? "SPEAKING" : undefined;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <p className="text-xs font-bold uppercase tracking-wider text-almi-accent-deep">
        AlmiDET practice
      </p>
      <h1 className="text-3xl font-semibold text-almi-ink">{def.label}</h1>
      {def.extraPractice && (
        <p className="inline-block rounded-full bg-almi-bg-peach px-3 py-1 text-xs font-semibold text-almi-ink">
          Extra practice · not part of the 2026 test
        </p>
      )}
      <p className="text-base text-almi-text">{def.blurb}</p>

      <div className="rounded-2xl border border-almi-bg-peach bg-almi-paper p-5 text-sm text-almi-text">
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
          <button
            type="submit"
            className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-almi-coral px-7 py-3 text-base font-semibold text-almi-ink hover:bg-almi-coral-deep"
          >
            Begin practice →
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
