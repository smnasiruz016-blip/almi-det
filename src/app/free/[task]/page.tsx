// RR-476 · one free task for a visitor without an account: start, the item with its official clock, the result, the next item. The open item
// lives in this browser's cookie (src/lib/det/guest.ts). A signed-in learner is sent to the same task in their account.

import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { DetAttempt, DetTaskType } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { isAlwaysFree } from "@/lib/det/always-free";
import { taskBySlug } from "@/lib/det/registry";
import { OFFICIAL_FACTS } from "@/lib/det/official-facts";
import { guestAttempt, startGuest, type GuestAttempt } from "@/lib/det/guest";
import { needsAudioContext } from "@/lib/det/client-payload";
import { loadAudio } from "@/lib/det/projection-context";
import { DetResult } from "@/components/det/DetResult";
import { TimedItem } from "@/components/det/TimedItem";
import { Icon } from "@/lively/icons";

const freeTask = (slug: string) => {
  const def = taskBySlug(slug);
  return def && def.live && isAlwaysFree(def.taskType) ? def : null;
};

export async function generateMetadata({ params }: { params: Promise<{ task: string }> }): Promise<Metadata> {
  const def = freeTask((await params).task);
  if (!def) return {};
  return {
    title: `${def.label}: free DET practice, no account`,
    description: def.blurb.slice(0, 155),
    alternates: { canonical: `/free/${def.slug}` },
  };
}

async function beginAction(formData: FormData) {
  "use server";
  const def = freeTask(String(formData.get("slug") ?? ""));
  if (!def) redirect("/free");
  const ok = await startGuest(def.taskType);
  redirect(ok ? `/free/${def.slug}` : `/free/${def.slug}?empty=1`);
}

function Begin({ slug, label }: { slug: string; label: string }) {
  return (
    <form action={beginAction}>
      <input type="hidden" name="slug" value={slug} />
      <button type="submit" className="lv-btn lv-btn-primary">
        {label} <Icon.Arrow size={20} />
      </button>
    </form>
  );
}

/** The result view reads an attempt row; a visitor has none, so this is the same shape with nothing saved behind it. */
const asAttempt = (a: GuestAttempt): DetAttempt =>
  ({
    id: a.id,
    taskType: a.taskType as DetTaskType,
    status: "SCORED",
    response: a.response,
    pointsEarned: a.done?.earned ?? 0,
    pointsMax: a.done?.max ?? 0,
    feedback: a.done?.feedback ?? null,
  }) as unknown as DetAttempt;

export default async function FreeTaskPage({ params, searchParams }: { params: Promise<{ task: string }>; searchParams: Promise<{ empty?: string }> }) {
  const { task } = await params;
  const { empty } = await searchParams;
  const def = freeTask(task);
  if (!def) notFound();
  if (await getCurrentUser()) redirect(`/practice/${def.slug}`);

  const open = await guestAttempt({ taskType: def.taskType });
  const facts = OFFICIAL_FACTS[def.taskType];
  // eslint-disable-next-line react-hooks/purity -- the server's clock for a timed item
  const now = Date.now();

  return (
    <main className="flex-1 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-2xl space-y-6">
        <p className="text-sm">
          <Link href="/free" className="font-semibold text-almi-ink underline underline-offset-4">All free tasks</Link>
        </p>
        {open?.attempt.done ? (
          <>
            <DetResult
              def={def}
              item={open.item}
              attempt={asAttempt(open.attempt)}
              next={
                <div className="flex flex-wrap items-center gap-3">
                  <Begin slug={def.slug} label="Next item" />
                  <Link href="/signup" className="lv-btn lv-btn-ghost text-[var(--lv-ink)]">Save my results: create a free account</Link>
                </div>
              }
            />
          </>
        ) : open ? (
          <>
            <header>
              <p className="text-xs font-bold uppercase tracking-wider text-almi-accent-deep">Free practice · {def.label}</p>
              <h1 className="mt-1 text-2xl font-semibold text-almi-ink">{open.item.title}</h1>
            </header>
            <TimedItem
              attemptId={open.attempt.id}
              taskType={def.taskType}
              item={open.item}
              startedAt={open.attempt.startedAt}
              stored={open.attempt.response}
              audio={needsAudioContext(def.taskType) ? await loadAudio(def.taskType, open.item.id) : {}}
              now={now}
            />
          </>
        ) : (
          <>
            <header>
              <p className="text-xs font-bold uppercase tracking-wider text-almi-accent-deep">Free practice · no account needed</p>
              <h1 className="lv-h2 lv-ink mt-1">{def.label}</h1>
              <p className="mt-3 text-base text-almi-text">{def.blurb}</p>
            </header>
            {facts && (
              <p className="lv-card p-5 text-base text-almi-text">
                <span className="font-semibold text-almi-ink">In the real test:</span> {facts.time}; {facts.perTest} per test; counts toward {facts.subscore}.{" "}
                <span className="text-almi-text-muted">(DET Question Guide 2026)</span>
              </p>
            )}
            {empty && <p className="rounded-xl border border-almi-coral/40 bg-almi-coral/5 px-4 py-3 text-sm text-almi-coral-deep">No practice items are live for this task yet.</p>}
            <Begin slug={def.slug} label="Begin" />
            <p className="text-sm text-almi-text">The clock starts when you press Begin.</p>
          </>
        )}
        <p className="text-xs text-almi-text-muted">
          Original to AlmiDET, never copied from Duolingo. Results are a practice estimate, not an official Duolingo English Test result.
        </p>
      </div>
    </main>
  );
}
