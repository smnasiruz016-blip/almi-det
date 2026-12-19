// RR-476 · one open practice item as the learner meets it, for the signed-in session page and the free pages alike: the composer with its
// clock running from the server's start, or, when the time ran out while the learner was away, the question what to do with it.

import type { DetTaskType } from "@prisma/client";
import { AttemptClock } from "@/components/det/AttemptClock";
import { DetComposer } from "@/components/det/composer-map";
import { PracticeAwayChoice } from "@/components/det/PracticeAwayChoice";
import { toClientPayload } from "@/lib/det/client-payload";
import { practiceAway, practiceDeadline } from "@/lib/det/practice-clock";

export function TimedItem({
  attemptId,
  taskType,
  item,
  startedAt,
  stored,
  audio,
  now,
  inMock = false,
}: {
  attemptId: string;
  taskType: DetTaskType;
  item: { title: string; prompt: string; payload: unknown };
  /** When the server opened the item (ms). */
  startedAt: number;
  stored: unknown;
  audio: Record<number, string>;
  /** The server's clock. */
  now: number;
  /** The mock's own section clock decides there (MockSection / MockAwayChoice). */
  inMock?: boolean;
}) {
  if (!inMock && practiceAway(practiceDeadline(taskType, startedAt, stored, item.payload), now)) {
    const stage = String((stored as { progress?: { stage?: unknown } } | null)?.progress?.stage ?? "");
    return <PracticeAwayChoice attemptId={attemptId} taskType={taskType} stage={stage} />;
  }
  return (
    <AttemptClock elapsedMs={Math.max(0, now - startedAt)}>
      <DetComposer
        key={`${attemptId}:${startedAt}`}
        attemptId={attemptId}
        taskType={taskType}
        prompt={item.prompt}
        // `title` is already on the page as its heading, so using it as the image's alt text adds nothing the learner cannot see —
        // unlike the rater's target, which is withheld entirely.
        title={item.title}
        payload={toClientPayload(taskType, item.payload, { audio, stored, now })}
      />
    </AttemptClock>
  );
}
