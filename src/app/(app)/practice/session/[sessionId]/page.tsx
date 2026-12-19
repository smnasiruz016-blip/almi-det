// Session driver: walks the user through an adaptive set or the full mock.
// IN_PROGRESS step → composer; SCORED step → per-step result + advance; all
// steps done → the aggregate result. Advancing is an explicit server action so
// adaptive difficulty is chosen from the step the user just finished.

import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getSessionView, advanceSession } from "@/lib/det/session";
import { defForItem } from "@/lib/det/variants";
import { TimedItem } from "@/components/det/TimedItem";
import { MockAutoNext } from "@/components/det/MockAutoNext";
import { DetResult } from "@/components/det/DetResult";
import { DetSessionResult } from "@/components/det/DetSessionResult";
import { needsAudioContext } from "@/lib/det/client-payload";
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

  const def = defForItem(current.taskType, current.item.payload);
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
    // RR-476: no result between the sections of a mock; the report at the end has them all.
    if (session.mode === "MOCK") {
      return (
        <div className="mx-auto max-w-2xl space-y-6">
          <p className="text-xs font-bold uppercase tracking-wider text-almi-accent-deep">Mock test · {def.label} · {stepLabel}</p>
          <MockAutoNext key={session.currentStep} action={advance} isLast={isLast} />
        </div>
      );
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

  // RR-476: the item with its clock running from the server's start; practice asks first when the time ran out while away.
  const composer = (
    <TimedItem
      attemptId={current.id}
      taskType={current.taskType}
      item={current.item}
      startedAt={current.startedAt.getTime()}
      stored={current.response}
      audio={audio}
      now={now}
      inMock={session.mode === "MOCK"}
    />
  );

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-wider text-almi-accent-deep">
          {session.mode === "MOCK" ? "Mock test · " : ""}{def.label} · {stepLabel}
        </p>
        <h1 className="mt-1 text-2xl font-semibold text-almi-ink">{current.item.title}</h1>
        {"retiredLabel" in def && <p className="lv-chip mt-2 bg-white text-almi-ink">{def.retiredLabel}</p>}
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
