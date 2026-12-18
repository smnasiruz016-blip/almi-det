// Mock test start page. One item per task type of the 2026 test (two
// Interactive Reading passages: one narrative, one expository), aggregated into
// the four honest subscore ranges + readiness band. Extra practice is never
// part of it (RR-419 DET-12). The mock includes AI tasks, so it needs a subscription.
//
// RR-460: it is a MOCK TEST, not "full-length": the real test has 15–18 Read and Select words, 6–9 Listen and Type items and so on,
// while the mock has one item of each type. Each section is timed on the server (src/lib/det/mock-clock.ts). An unfinished mock
// offers "Resume mock" and "Start a new mock".

import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { hasPaidAccess } from "@/lib/billing/plans";
import { prisma } from "@/lib/prisma";
import { startSession, MOCK_ORDER } from "@/lib/det/session";

async function startMockAction() {
  "use server";
  const user = await requireUser();
  // RR-397: paid only (the full mock is never part of the free 48 hours).
  if (!hasPaidAccess(user)) redirect("/pricing");
  const id = await startSession({ userId: user.id, mode: "MOCK" });
  if (!id) redirect("/practice?mockempty=1");
  redirect(`/practice/session/${id}`);
}

export default async function MockStartPage() {
  const user = await requireUser();
  const needsPaid = !hasPaidAccess(user);
  // RR-460: the learner's newest unfinished mock, if any.
  const unfinished = await prisma.detSession.findFirst({
    where: { userId: user.id, mode: "MOCK", status: "IN_PROGRESS" },
    orderBy: { startedAt: "desc" },
    select: { id: true, currentStep: true, targetCount: true, startedAt: true },
  });

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <p className="text-xs font-bold uppercase tracking-wider text-almi-accent-deep">AlmiDET</p>
      <h1 className="text-3xl font-semibold text-almi-ink">Mock test</h1>
      <p className="text-base text-almi-text">
        A mock test with one item of each task type of the 2026 test ({MOCK_ORDER.length} sections), in one sitting —
        including two Interactive Reading passages, one story and one factual text. Read Aloud and
        Listen, Then Speak are extra practice and are not included. It is shorter than the real test,
        which has several items of most types. The real test is adaptive; this mock uses a fixed set of
        task types so you can rehearse the format end to end.
      </p>

      <div className="rounded-2xl border border-almi-bg-peach bg-almi-paper p-5 text-sm text-almi-text">
        <p>
          Each section has a countdown: the official time for one item of that type, plus 30 seconds
          for loading and your microphone. At zero the section ends and the mock moves on; the answers
          you gave count. If you leave and the time runs out while you are away, nothing is submitted
          until you choose.
        </p>
        <p className="mt-3">
          At the end you get honest ranges for the four subscores — Listening, Speaking, Reading and
          Writing — on the 10–160 scale, a readiness band, and an overall range worked out with the
          official rule (the average of the four, rounded up to the next 0 or 5). Never one exact number.
        </p>
      </div>

      {needsPaid ? (
        <div className="rounded-xl border border-almi-accent/40 bg-almi-accent/10 px-4 py-3 text-sm text-almi-ink">
          The mock test includes AI feedback and is part of AlmiDET Pro.{" "}
          <a href="/pricing" className="font-semibold underline">
            Unlock for $12/month
          </a>
          .
        </div>
      ) : unfinished ? (
        <div className="space-y-3">
          <p className="text-sm text-almi-text">
            You have an unfinished mock (section {Math.min(unfinished.currentStep + 1, unfinished.targetCount)} of{" "}
            {unfinished.targetCount}).
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href={`/practice/session/${unfinished.id}`}
              className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-almi-coral px-7 py-3 text-base font-semibold text-almi-ink hover:bg-almi-coral-deep"
            >
              Resume mock
            </Link>
            <form action={startMockAction}>
              <button
                type="submit"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-almi-ink/20 px-7 py-3 text-base font-semibold text-almi-ink hover:border-almi-coral"
              >
                Start a new mock
              </button>
            </form>
          </div>
        </div>
      ) : (
        <form action={startMockAction}>
          <button
            type="submit"
            className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-almi-coral px-7 py-3 text-base font-semibold text-almi-ink hover:bg-almi-coral-deep"
          >
            Start the mock test →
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
