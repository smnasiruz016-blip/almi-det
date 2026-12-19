"use client";

// RR-476 · what the server shows when the time of a practice item ran out while the learner was away (a reload or a later visit). Nothing
// is sent without a choice: "Submit what I had" (the answers the server holds and the text still in this browser) or "Start this item
// again" (the same item, empty, with its full time). The mock has its own version of this rule (MockAwayChoice, RR-460).

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { DetTaskType } from "@prisma/client";
import { clearDraft, readDraft, restartOnServer } from "@/components/det/AttemptClock";
import { belowAiFloor } from "@/lib/det/words";

const str = (v: unknown) => (typeof v === "string" ? v : "");
const bag = (v: unknown) => (v && typeof v === "object" ? (v as Record<string, string>) : {});

type Plan = { steps: unknown[]; response: unknown; hasAnswer: boolean };

/** What "Submit what I had" sends, from the stage the server is at and the draft in this browser. */
function planFor(taskType: DetTaskType, stage: string, d: Record<string, unknown>): Plan {
  switch (taskType) {
    case "FILL_IN_THE_BLANKS":
    case "READ_AND_COMPLETE": {
      const filled = bag(d.filled);
      return { steps: [], response: { filled }, hasAnswer: Object.values(filled).some((v) => v.trim()) };
    }
    case "LISTEN_AND_TYPE":
      return { steps: [], response: { typed: str(d.typed) }, hasAnswer: str(d.typed).trim().length > 0 };
    case "WRITE_ABOUT_THE_PHOTO":
    case "WRITING_SAMPLE":
      return { steps: [], response: { text: str(d.text) }, hasAnswer: !belowAiFloor(str(d.text)) };
    case "INTERACTIVE_WRITING": {
      const p1 = str(d.part1), p2 = str(d.part2);
      const steps = stage === "2" ? [] : [{ kind: "part", key: "part1", text: p1 }];
      return { steps, response: { text: { part2: p2 } }, hasAnswer: stage === "2" || !belowAiFloor(p1) };
    }
    case "INTERACTIVE_LISTENING": {
      const filled = bag(d.filled);
      const steps = stage === "C" ? [] : [{ kind: "timeup", filled }];
      return { steps, response: { summary: str(d.summary) }, hasAnswer: stage === "B" || stage === "C" || Object.values(filled).some((v) => v.trim()) };
    }
    case "INTERACTIVE_READING":
      return { steps: [{ kind: "timeout" }], response: {}, hasAnswer: true };
    default:
      return { steps: [], response: {}, hasAnswer: false };
  }
}

const post = (url: string, body: unknown) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

export function PracticeAwayChoice({ attemptId, taskType, stage }: { attemptId: string; taskType: DetTaskType; stage: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState<null | "submit" | "again">(null);
  const [error, setError] = useState<string | null>(null);
  const [plan, setPlan] = useState<Plan | null>(null);
  useEffect(() => setPlan(planFor(taskType, stage, readDraft(attemptId))), [attemptId, taskType, stage]);

  async function submit() {
    if (!plan) return;
    setBusy("submit");
    setError(null);
    try {
      for (const step of plan.steps) await post("/api/det/staged/advance", { attemptId, step });
      const res = await post("/api/det/submit", { attemptId, response: plan.response, timeSpentSeconds: 0 });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Something went wrong. Try again.");
        setBusy(null);
        return;
      }
      clearDraft(attemptId);
      router.refresh();
    } catch {
      setError("Network error. Try again.");
      setBusy(null);
    }
  }

  async function again() {
    setBusy("again");
    setError(null);
    if (!(await restartOnServer(attemptId, "fresh"))) {
      setError("Something went wrong. Try again.");
      setBusy(null);
      return;
    }
    clearDraft(attemptId);
    router.refresh();
  }

  return (
    <div className="space-y-4 rounded-2xl border border-almi-coral/40 bg-almi-coral/10 p-6">
      <h2 className="text-xl font-semibold text-almi-ink">Time ran out for this item while you were away</h2>
      <p className="text-sm text-almi-text">
        Nothing has been submitted. {plan?.hasAnswer ? "Submit the answer you had, or start this item again with its full time." : "Start this item again with its full time."}
      </p>
      <div className="flex flex-wrap gap-3">
        <button type="button" className="lv-btn lv-btn-primary" disabled={busy !== null} onClick={again}>
          {busy === "again" ? "Starting…" : "Start this item again"}
        </button>
        {plan?.hasAnswer && (
          <button type="button" className="lv-btn lv-btn-ghost" disabled={busy !== null} onClick={submit}>
            {busy === "submit" ? "Submitting…" : "Submit what I had"}
          </button>
        )}
      </div>
      {error && <p className="text-sm font-medium text-almi-coral-deep">{error}</p>}
    </div>
  );
}
