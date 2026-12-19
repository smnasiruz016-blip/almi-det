// Practice dashboard (RR-419 DET-18). Everything on it comes from the learner's
// own scored attempts: four skill cards with honest ranges, the overall-range
// gauge (only when all four skills have evidence) next to the learner's own
// target, real progress counts, and one clear next action. With no practice
// yet, every card shows an empty state and nothing is invented.
//
// Below it, every task type as tabs by skill, with the official facts.

import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DET_TASKS } from "@/lib/det/registry";
import { SUBSCORE_KEYS, SUBSCORE_LABEL, SUBSCORE_MEANING } from "@/lib/det/types";
import { buildDashboard } from "@/lib/det/dashboard";
import { DET_MAX, DET_MIN, DET_STEP } from "@/lib/det/scale";
import { taskCards } from "@/lib/det/task-cards";
import { liveCounts } from "@/lib/det/live-counts";
import { isAlwaysFree } from "@/lib/det/always-free";
import { FreeTimeBanner } from "@/components/FreeTimeBanner";
import { isTasteActive } from "@/lib/billing/taste";
import { SkillCard } from "@/lively/blocks";
import { ProgressRing } from "@/lively/ProgressRing";
import { WelcomeBanner } from "@/lively/client";
import { ProgressMeter } from "@/components/almi-dashboard/ProgressMeter";
import { NextStepCard } from "@/components/almi-dashboard/NextStepCard";
import { TargetPlanner } from "@/components/almi-dashboard/TargetPlanner";
import { TaskTabs } from "@/components/det/TaskTabs";
import { StudyPlan } from "@/components/det/StudyPlan";

export default async function PracticePage() {
  const user = await requireUser();
  // RR-397: inside the free 48 hours (no card), the AI Writing and Speaking tasks are open with 1 AI-scored Writing + 1 AI-scored Speaking
  const free48 = isTasteActive(user);

  const attempts = await prisma.detAttempt.findMany({
    where: { userId: user.id, status: "SCORED" },
    select: { taskType: true, status: true, pointsEarned: true, pointsMax: true, submittedAt: true, feedback: true },
    orderBy: { submittedAt: "desc" },
    take: 500,
  });
  const d = buildDashboard(attempts);
  const empty = d.totalScored === 0;
  const nextDef = DET_TASKS[d.next.taskType];
  const firstName = user.name?.trim().split(/\s+/)[0];

  const counts = await liveCounts();
  const cards = taskCards((def) =>
    isAlwaysFree(def.taskType)
      ? def.scoringMode === "AI" ? "Auto-marked · Free · AI summary feedback in Pro" : "Auto-marked · Free"
      : def.scoringMode !== "AI"
      ? def.skill === "SPEAKING"
        ? "Auto-marked"
        : "Auto-marked · Free"
      : free48 && (def.skill === "WRITING" || def.skill === "SPEAKING")
        ? "AI feedback · 1 free in your 48 hours"
        : "AI feedback · Pro",
    { counts: counts?.bySlug },
  );

  return (
    <div className="space-y-8">
      <WelcomeBanner firstName={firstName ?? null} storageKey="almidet.target.v1" setTargetHref="#target">
        {empty
          ? "Nothing scored yet. Each task you finish adds to the skill it belongs to, and your ranges appear here."
          : `Built from your ${d.totalScored} scored ${d.totalScored === 1 ? "task" : "tasks"} (the latest 10 per skill). Ranges on the 10–160 scale, never one exact number.`}
      </WelcomeBanner>

      <FreeTimeBanner user={user} />

      <section className="grid gap-5 lg:grid-cols-3">
        <div id="target" className="scroll-mt-24 lg:col-span-1">
          <TargetPlanner
            storageKey="almidet.target.v1"
            min={DET_MIN}
            max={DET_MAX}
            step={DET_STEP}
            overall={d.overall}
            overallMissingText={`Practice all four skills to see your overall range (${d.practicedSkills} of 4 so far).`}
            bandColor="var(--lv-brand)"
            targetColor="var(--lv-ink)"
            scaleName="10–160 scale"
          />
        </div>
        <div className="flex flex-col gap-5 lg:col-span-2">
          <NextStepCard
            eyebrow="Next practice"
            title={nextDef.label}
            reason={empty ? "Start with Listening: the first of the four subscores, and a quick task." : d.next.reason}
            href={`/practice/${nextDef.slug}`}
            cta="Start now"
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="lv-card p-6 text-[var(--lv-ink)]">
              <ProgressRing
                value={d.typesTriedThisWeek}
                max={d.typesTotal}
                label="Task types tried this week"
                sub={d.typesTriedThisWeek === 0 ? "None yet this week. One task fills the first step of the ring." : `Scored tasks in the last 7 days: ${d.scoredLast7Days}`}
                size={112}
              />
            </div>
            <div className="lv-card p-6">
              <ProgressMeter
                label="Skills practiced"
                value={d.practicedSkills}
                max={4}
                valueText={`${d.practicedSkills} of 4`}
                detail="Your overall range needs all four."
                fillClass="bg-[var(--lv-brand)]"
              />
              <div className="mt-4">
                <ProgressMeter
                  label="Task types tried (ever)"
                  value={d.typesTried}
                  max={d.typesTotal}
                  valueText={`${d.typesTried} of ${d.typesTotal}`}
                  detail="Every official 2026 task type you have scored at least once."
                  fillClass="bg-[var(--lv-deep)]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <StudyPlan storageKey="almidet.target.v1" estimate={d.estimate} />

      <section aria-labelledby="skills-h">
        <h2 id="skills-h" className="lv-h3 lv-ink">Your four subscores</h2>
        {empty && (
          <div className="mt-3 flex items-center gap-4 rounded-[1.5rem] p-5" style={{ background: "var(--lv-soft)" }}>
            <svg aria-hidden viewBox="0 0 96 64" className="h-16 w-24 flex-shrink-0">
              <rect x="6" y="30" width="16" height="28" rx="5" fill="var(--lv-skill-listening)" opacity="0.5" />
              <rect x="28" y="20" width="16" height="38" rx="5" fill="var(--lv-skill-speaking)" opacity="0.5" />
              <rect x="50" y="10" width="16" height="48" rx="5" fill="var(--lv-skill-reading)" opacity="0.5" />
              <rect x="72" y="24" width="16" height="34" rx="5" fill="var(--lv-skill-writing)" opacity="0.5" />
              <path d="M8 8l4 6 4-6M84 6l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="var(--lv-brand)" />
            </svg>
            <p className="lv-ink text-base font-semibold">Your four skill cards fill in as you practice. Nothing is shown until you have a real result.</p>
          </div>
        )}
        <div className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {SUBSCORE_KEYS.map((k, i) => {
            const r = d.estimate[k];
            return (
              <SkillCard
                key={k}
                skill={k}
                label={SUBSCORE_LABEL[k]}
                meaning={SUBSCORE_MEANING[k]}
                range={r}
                rangeText={r ? `${r[0]}–${r[1]}` : ""}
                emptyText={`No scored ${SUBSCORE_LABEL[k]} practice yet.`}
                color={`var(--lv-skill-${k})`}
                fill={`var(--color-skill-${k})`}
                countText={`from ${d.counts[k]} scored task${d.counts[k] === 1 ? "" : "s"}`}
                scale={{ min: DET_MIN, max: DET_MAX }}
                delay={i * 80}
              />
            );
          })}
        </div>
      </section>

      <section aria-labelledby="tasks-h">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="tasks-h" className="lv-h2 lv-ink">Choose a task</h2>
            <p className="lv-muted mt-1 max-w-2xl text-base">The task types of the 2026 test, by skill, with the official time and count for each.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/practice/words" className="lv-btn lv-btn-ghost lv-btn-sm text-[var(--lv-ink)]">Words to review</Link>
            <Link href="/practice/mock" className="lv-btn lv-btn-ghost lv-btn-sm text-[var(--lv-ink)]">
              Mock test (Pro)
            </Link>
          </div>
        </div>
        <div className="mt-6">
          <TaskTabs cards={cards} />
        </div>
      </section>

      <p className="text-xs text-almi-text-muted">
        Every task here is written from scratch by AlmiDET. We never copy or reproduce Duolingo&apos;s test material.
        Ranges are practice estimates, not official Duolingo English Test results. Your target is saved in this browser
        only.
      </p>
    </div>
  );
}
