// Session driver: walks the user through an adaptive set or the full mock.
// IN_PROGRESS step → composer; SCORED step → per-step result + advance; all
// steps done → the aggregate result. Advancing is an explicit server action so
// adaptive difficulty is chosen from the step the user just finished.

import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getSessionView, advanceSession } from "@/lib/det/session";
import { DET_TASKS } from "@/lib/det/registry";
import { DetComposer } from "@/components/det/composer-map";
import { DetResult } from "@/components/det/DetResult";
import { DetSessionResult } from "@/components/det/DetSessionResult";
import { toClientPayload, needsAudioContext } from "@/lib/det/client-payload";
import { loadAudio } from "@/lib/det/projection-context";
import { mockSectionState } from "@/lib/det/mock-clock";
import { MockAwayChoice, MockSection } from "@/components/det/MockSectionClock";

export default async function SessionPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const user = await requireUser();
  const { sessionId } = await params;
  const session = await getSessionView(sessionId, user.id);
  if (!session) notFound();

  if (session.status === "COMPLETED") {
    return <DetSessionResult session={session} attempts={session.attempts} />;
  }

  const current = session.attempts.find((a) => a.sessionStep === session.currentStep);
  if (!current) notFound();

  const def = DET_TASKS[current.taskType];
  const stepLabel = `Question ${session.currentStep + 1} of ${session.targetCount}`;
  const isLast = session.currentStep + 1 >= session.targetCount;

  // Pre-rendered clip URLs, for the one task type whose projection carries audio
  // (Listen and Type fetches its clip through /api/det/audio instead). Guarded so
  // the other six types do not pay for a query they cannot use.
  //
  // A task that projects audio is also a task that projects it PER STAGE:
  // toClientPayload is handed the stored response so the projection can release
  // the current stage only. See src/lib/det/il-stages.ts.
  // RR-419: the same loader the stage route uses, so a reload and a step response agree.
  const audio = needsAudioContext(current.taskType) ? await loadAudio(current.taskType, current.itemId) : {};
  // eslint-disable-next-line react-hooks/purity -- the server's clock for a timed step (Read and Select, Interactive Reading)
  const now = Date.now();

  if (current.status === "SCORED") {
    async function advance() {
      "use server";
      const u = await requireUser();
      await advanceSession(sessionId, u.id);
      redirect(`/practice/session/${sessionId}`);
    }
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <p className="text-xs font-bold uppercase tracking-wider text-almi-text-muted">{stepLabel}</p>
        <DetResult def={def} item={current.item} attempt={current} variant="step" />
        <form action={advance}>
          <button
            type="submit"
            className="lv-btn lv-btn-primary"
          >
            {isLast ? "See results →" : "Next question →"}
          </button>
        </form>
      </div>
    );
  }

  // RR-460: the mock countdown standard. Each mock step is a section with a deadline on the server (its start + its minutes).
  const clock = session.mode === "MOCK" ? mockSectionState(current.startedAt, current.taskType, now) : null;
  if (clock?.expired) {
    // The time ran out while the learner was away: never submitted silently, always their explicit choice.
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <p className="text-xs font-bold uppercase tracking-wider text-almi-accent-deep">
          Mock test · {def.label} · {stepLabel}
        </p>
        <MockAwayChoice attemptId={current.id} />
      </div>
    );
  }

  const composer = (
    <DetComposer
      key={`${current.id}:${current.startedAt.getTime()}`}
      attemptId={current.id}
      taskType={current.taskType}
      prompt={current.item.prompt}
      // `title` is already rendered as the <h1> above, so reusing it as the
      // image's alt text adds no information the taker cannot already see —
      // unlike the rater target, which is now withheld entirely.
      title={current.item.title}
      payload={toClientPayload(current.taskType, current.item.payload, {
        audio,
        stored: current.response,
        now,
      })}
    />
  );

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-wider text-almi-accent-deep">
          {session.mode === "MOCK" ? "Mock test · " : ""}{def.label} · {stepLabel}
        </p>
        <h1 className="mt-1 text-2xl font-semibold text-almi-ink">{current.item.title}</h1>
        {session.mode === "ADAPTIVE" && session.targetCount > 1 && (
          <p className="mt-1 text-xs text-almi-text-muted">
            Adaptive practice — questions adjust to your level.
          </p>
        )}
      </header>
      {clock ? (
        <MockSection key={`${current.id}:${current.startedAt.getTime()}`} attemptId={current.id} deadline={clock.deadline} serverNow={now}>
          {composer}
        </MockSection>
      ) : (
        composer
      )}
    </div>
  );
}
