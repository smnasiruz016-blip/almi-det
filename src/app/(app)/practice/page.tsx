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
import { SKILL_STYLE } from "@/lib/det/skill-style";
import { DET_MAX, DET_MIN, DET_STEP } from "@/lib/det/scale";
import { taskCards } from "@/lib/det/task-cards";
import { FreeTimeBanner } from "@/components/FreeTimeBanner";
import { isTasteActive } from "@/lib/billing/taste";
import { SkillScoreCard } from "@/components/almi-dashboard/SkillScoreCard";
import { ProgressMeter } from "@/components/almi-dashboard/ProgressMeter";
import { NextStepCard } from "@/components/almi-dashboard/NextStepCard";
import { TargetPlanner } from "@/components/almi-dashboard/TargetPlanner";
import { TaskTabs } from "@/components/det/TaskTabs";

export default async function PracticePage() {
  const user = await requireUser();
  // RR-397: inside the free 48 hours (no card), the AI Writing and Speaking tasks are open with 1 AI-scored Writing + 1 AI-scored Speaking
  const free48 = isTasteActive(user);

  const attempts = await prisma.detAttempt.findMany({
    where: { userId: user.id, status: "SCORED" },
    select: { taskType: true, status: true, pointsEarned: true, pointsMax: true, submittedAt: true },
    orderBy: { submittedAt: "desc" },
    take: 500,
  });
  const d = buildDashboard(attempts);
  const empty = d.totalScored === 0;
  const nextDef = DET_TASKS[d.next.taskType];
  const firstName = user.name?.trim().split(/\s+/)[0];

  const cards = taskCards((def) =>
    def.scoringMode !== "AI"
      ? def.skill === "SPEAKING"
        ? "Auto-marked"
        : "Auto-marked · Free"
      : free48 && (def.skill === "WRITING" || def.skill === "SPEAKING")
        ? "AI feedback · 1 free in your 48 hours"
        : "AI feedback · Pro",
  );

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-almi-accent-deep">AlmiDET · your practice</p>
          <h1 className="mt-1 text-3xl font-semibold text-almi-ink">
            {firstName ? `Welcome back, ${firstName}` : "Your practice dashboard"}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-almi-text">
            {empty
              ? "Nothing scored yet. Each task you finish adds to the skill it belongs to, and your ranges appear here."
              : `Built from your ${d.totalScored} scored ${d.totalScored === 1 ? "task" : "tasks"} (the latest 10 per skill). Ranges on the 10–160 scale, never one exact number.`}
          </p>
        </div>
        <Link href="/practice/mock" className="inline-flex min-h-[44px] items-center rounded-full border border-almi-coral/50 px-5 text-sm font-semibold text-almi-coral-deep hover:bg-almi-coral/10">
          Full-length practice (Pro) →
        </Link>
      </header>

      <FreeTimeBanner user={user} />

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <TargetPlanner
            storageKey="almidet.target.v1"
            min={DET_MIN}
            max={DET_MAX}
            step={DET_STEP}
            overall={d.overall}
            overallMissingText={`Practice all four skills to see your overall range (${d.practicedSkills} of 4 so far).`}
            bandColor="var(--color-almi-accent)"
            targetColor="var(--color-almi-ink)"
            scaleName="10–160 scale"
          />
        </div>
        <div className="flex flex-col gap-4 lg:col-span-2">
          <NextStepCard
            eyebrow="Next practice"
            title={nextDef.label}
            reason={empty ? "Start with Listening: the first of the four subscores, and a quick task." : d.next.reason}
            href={`/practice/${nextDef.slug}`}
            cta="Start"
          />
          <div className="grid gap-4 rounded-2xl border border-almi-bg-peach bg-almi-paper p-5 sm:grid-cols-2">
            <ProgressMeter
              label="Skills practiced"
              value={d.practicedSkills}
              max={4}
              valueText={`${d.practicedSkills} of 4`}
              detail="Your overall range needs all four."
              fillClass="bg-almi-accent"
            />
            <ProgressMeter
              label="Task types tried"
              value={d.typesTried}
              max={d.typesTotal}
              valueText={`${d.typesTried} of ${d.typesTotal}`}
              detail={`Scored in the last 7 days: ${d.scoredLast7Days}`}
              fillClass="bg-almi-coral"
            />
          </div>
        </div>
      </section>

      <section aria-labelledby="skills-h">
        <h2 id="skills-h" className="text-sm font-bold uppercase tracking-wider text-almi-text-muted">
          Your four subscores
        </h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {SUBSCORE_KEYS.map((k) => (
            <SkillScoreCard
              key={k}
              label={SUBSCORE_LABEL[k]}
              letter={SKILL_STYLE[k].letter}
              meaning={SUBSCORE_MEANING[k]}
              range={d.estimate[k]}
              scaleNote="on 10–160"
              count={d.counts[k]}
              emptyText={`No scored ${SUBSCORE_LABEL[k]} practice yet.`}
              tint={SKILL_STYLE[k]}
              scale={{ min: DET_MIN, max: DET_MAX }}
            />
          ))}
        </div>
      </section>

      <section aria-labelledby="tasks-h">
        <h2 id="tasks-h" className="text-2xl font-semibold text-almi-ink">Choose a task</h2>
        <p className="mt-1 max-w-2xl text-sm text-almi-text">
          The task types of the 2026 test, by skill, with the official time and count for each.
        </p>
        <div className="mt-5">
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
