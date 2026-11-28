// Full-length mock start page. One item per task type of the 2026 test (two
// Interactive Reading passages: one narrative, one expository), aggregated into
// the four honest subscore ranges + readiness band. Extra practice is never
// part of it (RR-419 DET-12). The mock includes AI tasks, so it needs a subscription.

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { hasPaidAccess } from "@/lib/billing/plans";
import { startSession } from "@/lib/det/session";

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

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <p className="text-xs font-bold uppercase tracking-wider text-almi-accent-deep">AlmiDET</p>
      <h1 className="text-3xl font-semibold text-almi-ink">Full-length practice</h1>
      <p className="text-base text-almi-text">
        A full-length practice run with one of each task type of the 2026 test, in one sitting —
        including two Interactive Reading passages, one story and one factual text. Read Aloud and
        Listen, Then Speak are extra practice and are not included. The real test is adaptive; this
        practice uses fixed task sets so you can rehearse the format end to end.
      </p>

      <div className="rounded-2xl border border-almi-bg-peach bg-almi-paper p-5 text-sm text-almi-text">
        <p>
          At the end you get honest ranges for the four subscores — Listening, Speaking, Reading and
          Writing — on the 10–160 scale, a readiness band, and an overall range worked out with the
          official rule (the average of the four, rounded up to the next 0 or 5). Never one exact number.
        </p>
      </div>

      {needsPaid ? (
        <div className="rounded-xl border border-almi-accent/40 bg-almi-accent/10 px-4 py-3 text-sm text-almi-ink">
          The full-length practice includes AI feedback and is part of AlmiDET Pro.{" "}
          <a href="/pricing" className="font-semibold underline">
            Unlock for $12/month
          </a>
          .
        </div>
      ) : (
        <form action={startMockAction}>
          <button
            type="submit"
            className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-almi-coral px-7 py-3 text-base font-semibold text-almi-ink hover:bg-almi-coral-deep"
          >
            Begin full-length practice →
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
