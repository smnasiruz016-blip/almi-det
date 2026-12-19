// Mock test start page. RR-476: four timed mocks (src/lib/det/mock-plan.ts). The FULL mock has the official number of each task in the
// official order of the guide; the SHORT one has one of each (the mock AlmiDET had before); Reading and Listening are section drills.
// Extra practice is never part of any of them (RR-419 DET-12). Mocks need a subscription.
//
// Every step is timed on the server (src/lib/det/mock-clock.ts). An unfinished mock offers "Resume mock" and "Start a new mock" (RR-460).

import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { hasPaidAccess } from "@/lib/billing/plans";
import { prisma } from "@/lib/prisma";
import { startSession } from "@/lib/det/session";
import { MOCK_KINDS, MOCK_NAME, mockKindOf, mockMinutes, mockPlanFor, type MockKind } from "@/lib/det/mock-plan";
import { DET_TASKS } from "@/lib/det/registry";

async function startMockAction(formData: FormData) {
  "use server";
  const user = await requireUser();
  // RR-397: paid only (a mock is never part of the free 48 hours).
  if (!hasPaidAccess(user)) redirect("/pricing");
  const kind = MOCK_KINDS.find((k) => k === formData.get("kind")) ?? "FULL";
  const id = await startSession({ userId: user.id, mode: "MOCK", mock: kind });
  if (!id) redirect("/practice?mockempty=1");
  redirect(`/practice/session/${id}`);
}

const ABOUT: Record<MockKind, string> = {
  FULL: "Everything the real test has, in one sitting: the official number of each task, then the Writing Sample and the Speaking Sample.",
  SHORT: "One of each task, with two reading passages. A shorter run through the whole format.",
  READING: "The reading tasks only.",
  LISTENING: "The listening tasks only.",
};

export default async function MockStartPage() {
  const user = await requireUser();
  const needsPaid = !hasPaidAccess(user);
  // RR-460: the learner's newest unfinished mock, if any.
  const unfinished = await prisma.detSession.findFirst({
    where: { userId: user.id, mode: "MOCK", status: "IN_PROGRESS" },
    orderBy: { startedAt: "desc" },
    select: { id: true, currentStep: true, targetCount: true, plan: true },
  });
  const full = mockPlanFor("FULL");
  const counted = [...new Set(full)].map((t) => ({ label: DET_TASKS[t].label, n: full.filter((x) => x === t).length }));

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <header>
        <h1 className="lv-h2 lv-ink">Mock test</h1>
        <p className="mt-3 text-base text-almi-text">
          Timed like the real test, with your score report at the end: an overall score and eight subscores on the 10–160 scale, shown as ranges with the
          CEFR level. It is an unofficial estimate.
        </p>
      </header>

      {needsPaid ? (
        <p className="rounded-xl border border-almi-accent/40 bg-almi-accent/10 px-4 py-3 text-base text-almi-ink">
          The mocks include AI feedback and are part of AlmiDET Pro.{" "}
          <Link href="/pricing" className="font-semibold underline">Unlock for $12/month</Link>. The Reading and Listening tasks stay{" "}
          <Link href="/practice" className="font-semibold underline">free to practice</Link>.
        </p>
      ) : (
        unfinished && (
          <div className="lv-card flex flex-wrap items-center justify-between gap-4 p-5">
            <p className="text-base text-almi-ink">
              Unfinished: <strong>{MOCK_NAME[mockKindOf(unfinished.plan)]}</strong>, section {Math.min(unfinished.currentStep + 1, unfinished.targetCount)} of{" "}
              {unfinished.targetCount}.
            </p>
            <Link href={`/practice/session/${unfinished.id}`} className="lv-btn lv-btn-primary">Resume mock</Link>
          </div>
        )
      )}

      <section aria-labelledby="start-h" className="space-y-4">
        {!needsPaid && <h2 id="start-h" className="lv-h3 lv-ink">{unfinished ? "Start a new mock" : "Choose a mock"}</h2>}
        {needsPaid && <h2 id="start-h" className="lv-h3 lv-ink">The four mocks</h2>}
        <ul className="grid gap-4 sm:grid-cols-2">
          {MOCK_KINDS.map((k) => (
            <li key={k} className="lv-card flex flex-col p-6">
              <h3 className="text-xl font-extrabold text-almi-ink">{MOCK_NAME[k]}</h3>
              <p className="mt-1 text-sm font-semibold text-almi-text">
                {mockPlanFor(k).length} sections · up to about {mockMinutes(k)} minutes
              </p>
              <p className="mt-3 flex-1 text-base text-almi-text">{ABOUT[k]}</p>
              {!needsPaid && (
                <form action={startMockAction} className="mt-5">
                  <input type="hidden" name="kind" value={k} />
                  <button type="submit" className={`lv-btn lv-btn-sm ${k === "FULL" ? "lv-btn-primary" : "lv-btn-ghost text-[var(--lv-ink)]"}`}>
                    Start
                  </button>
                </form>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="how-h" className="text-base text-almi-text">
        <h2 id="how-h" className="lv-h3 lv-ink">How it works</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>Each section has a countdown: the official time for one item, plus 30 seconds for loading and your microphone. At zero the section ends and the mock moves on; the answers you gave count.</li>
          <li>No results are shown between sections. The next item of the same task gets harder or easier with your answers.</li>
          <li>If you leave and the time runs out while you are away, nothing is submitted until you choose.</li>
          <li>The real test mixes its questions and decides the exact number as you answer, so it can be longer or shorter than ours. Only Duolingo can give a real score.</li>
        </ul>
        <details className="mt-4">
          <summary className="cursor-pointer font-semibold text-almi-ink">What is in the full mock</summary>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
            {counted.map((c) => (
              <li key={c.label}>{c.label}{c.n > 1 ? ` × ${c.n}` : ""}</li>
            ))}
          </ol>
          <p className="mt-2 text-sm text-almi-text-muted">Counts from the DET Question Guide (2026); where it gives a range, the smallest number. Read and Select is one run of 15–18 words.</p>
        </details>
      </section>

      <p className="text-xs text-almi-text-muted">
        Original to AlmiDET, never copied from Duolingo. Results are a practice estimate, not an official Duolingo English Test result.
      </p>
    </div>
  );
}
