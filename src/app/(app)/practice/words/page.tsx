// RR-476 · "Words to review": the words this learner missed, from their own saved answers (src/lib/det/missed-words.ts).

import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { missedWords, WORD_TASKS } from "@/lib/det/missed-words";

export const metadata = { title: "Words to review" };

export default async function WordsPage() {
  const user = await requireUser();
  const latest = await prisma.detAttempt.findMany({
    where: { userId: user.id, status: "SCORED", taskType: { in: WORD_TASKS } },
    orderBy: { submittedAt: "desc" },
    take: 150,
    select: { taskType: true, response: true, item: { select: { payload: true } } },
  });
  const words = missedWords(latest.reverse().map((a) => ({ taskType: a.taskType, response: a.response, payload: a.item.payload })));
  const real = words.filter((w) => w.kind === "real");
  const invented = words.filter((w) => w.kind === "invented");
  const list = (ws: typeof words) => (
    <ul className="mt-3 flex flex-wrap gap-2">
      {ws.map((w) => (
        <li key={w.word} className="rounded-full border border-almi-bg-peach bg-almi-paper px-4 py-2 text-base font-semibold text-almi-ink">
          {w.word}
          {w.times > 1 ? <span className="ml-1.5 text-xs text-almi-text-muted">missed {w.times} times</span> : null}
        </li>
      ))}
    </ul>
  );
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <header>
        <h1 className="lv-h2 lv-ink">Words to review</h1>
        <p className="mt-2 text-base text-almi-text">
          The words you missed in Read and Select, Fill in the Blanks and Read and Complete, the newest first. A word leaves the list when you get it right.
        </p>
      </header>
      {words.length === 0 ? (
        <p className="text-base text-almi-text">
          Nothing here yet. <Link href="/practice/read-and-select" className="font-semibold text-almi-ink underline underline-offset-4">Practice Read and Select</Link> and the words you miss will appear here.
        </p>
      ) : (
        <>
          {real.length > 0 && (
            <section>
              <h2 className="lv-h3 lv-ink">Real words to learn ({real.length})</h2>
              {list(real)}
            </section>
          )}
          {invented.length > 0 && (
            <section>
              <h2 className="lv-h3 lv-ink">Not English words ({invented.length})</h2>
              <p className="mt-1 text-sm text-almi-text">You said Yes to these. They were made up for the task.</p>
              {list(invented)}
            </section>
          )}
        </>
      )}
    </div>
  );
}
