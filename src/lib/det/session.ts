// Session engine for adaptive sets and the full mock.
//
// ADAPTIVE: a run of items of ONE task type whose difficulty pool
// (FOUNDATION/CORE/STRETCH) moves with the user's performance — genuine
// difficulty-pool adaptivity, NOT a reproduction of DET's proprietary engine.
// Objective tasks run 5 steps (adapting as you go); AI tasks run a single step
// whose difficulty is chosen from the user's recent history.
//
// MOCK: one item per task type across all four skills, aggregated into the four
// honest subscore ranges (Listening, Speaking, Reading, Writing) + a readiness band.

import { Prisma } from "@prisma/client";
import type { DetDifficulty, DetTaskType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { DET_TASKS, TASK_ORDER } from "@/lib/det/registry";


// DERIVED, not hand-listed: one representative item per LIVE task type, in
// registry order. A type registered with live:false (built, no content yet) is
// skipped automatically, so it can never strand a mock on an item that does not
// exist — and flipping live:true is all it takes to include it.
//
// RR-419: extra-practice types (Read Aloud, Listen, Then Speak — not in the
// 2026 test) are never part of a full test (DET-12). Interactive Reading appears
// TWICE: the official test always has at least one narrative and one expository
// text (DET-09), so the first IR step asks for a narrative passage and the second
// for an expository one.
export const MOCK_ORDER: DetTaskType[] = TASK_ORDER.filter(
  (t) => DET_TASKS[t].live && !DET_TASKS[t].extraPractice,
).flatMap((t) => (t === "INTERACTIVE_READING" ? [t, t] : [t]));

/** The genre a mock step asks for: Interactive Reading's 1st occurrence is a
 *  narrative, its 2nd an expository text. Other steps ask for none. */
export function mockGenreFor(plan: readonly DetTaskType[], step: number): IRGenre | undefined {
  if (plan[step] !== "INTERACTIVE_READING") return undefined;
  const nth = plan.slice(0, step).filter((t) => t === "INTERACTIVE_READING").length;
  return nth === 0 ? "narrative" : nth === 1 ? "expository" : undefined;
}

export type IRGenre = "narrative" | "expository";

const DIFFICULTIES: DetDifficulty[] = ["FOUNDATION", "CORE", "STRETCH"];
const ADAPTIVE_OBJECTIVE_STEPS = 5;

function fractionOf(a: { pointsEarned: number; pointsMax: number }): number {
  return a.pointsMax ? a.pointsEarned / a.pointsMax : 0;
}

function adaptDifficulty(current: DetDifficulty, fraction: number): DetDifficulty {
  let i = DIFFICULTIES.indexOf(current);
  if (fraction >= 0.8) i = Math.min(DIFFICULTIES.length - 1, i + 1);
  else if (fraction < 0.5) i = Math.max(0, i - 1);
  return DIFFICULTIES[i];
}

async function pickItemId(
  taskType: DetTaskType,
  difficulty: DetDifficulty,
  excludeIds: string[] = [],
  genre?: IRGenre,
): Promise<string | null> {
  const notIn = excludeIds.length ? { id: { notIn: excludeIds } } : {};
  // A genre (mock Interactive Reading) is asked for first; if no active item is
  // tagged with it (e.g. before the RR-419 content is written), fall through to
  // the ordinary pools rather than stranding the mock.
  if (genre) {
    const tagged = await prisma.detItem.findMany({
      where: { taskType, active: true, payload: { path: ["genre"], equals: genre }, ...notIn },
      select: { id: true },
    });
    if (tagged.length) return tagged[Math.floor(Math.random() * tagged.length)].id;
  }
  // Prefer the difficulty pool, then any unused item, then anything at all.
  let pool = await prisma.detItem.findMany({
    where: { taskType, active: true, difficulty, ...notIn },
    select: { id: true },
  });
  if (pool.length === 0) {
    pool = await prisma.detItem.findMany({
      where: { taskType, active: true, ...notIn },
      select: { id: true },
    });
  }
  if (pool.length === 0) {
    pool = await prisma.detItem.findMany({
      where: { taskType, active: true },
      select: { id: true },
    });
  }
  if (pool.length === 0) return null;
  return pool[Math.floor(Math.random() * pool.length)].id;
}

async function pickAdaptiveStart(
  userId: string,
  taskType: DetTaskType,
): Promise<DetDifficulty> {
  const recent = await prisma.detAttempt.findMany({
    where: { userId, taskType, status: "SCORED" },
    orderBy: { submittedAt: "desc" },
    take: 5,
    select: { pointsEarned: true, pointsMax: true },
  });
  if (recent.length === 0) return "CORE";
  const fr = recent.reduce((s, a) => s + fractionOf(a), 0) / recent.length;
  if (fr >= 0.8) return "STRETCH";
  if (fr < 0.5) return "FOUNDATION";
  return "CORE";
}

async function createStepAttempt(params: {
  userId: string;
  sessionId: string;
  step: number;
  taskType: DetTaskType;
  difficulty: DetDifficulty;
  excludeIds?: string[];
  genre?: IRGenre;
}): Promise<boolean> {
  const itemId = await pickItemId(params.taskType, params.difficulty, params.excludeIds ?? [], params.genre);
  if (!itemId) return false;
  await prisma.detAttempt.create({
    data: {
      userId: params.userId,
      itemId,
      taskType: params.taskType,
      status: "IN_PROGRESS",
      sessionId: params.sessionId,
      sessionStep: params.step,
    },
  });
  return true;
}

export async function startSession(input: {
  userId: string;
  mode: "ADAPTIVE" | "MOCK";
  taskType?: DetTaskType;
}): Promise<string | null> {
  if (input.mode === "MOCK") {
    const session = await prisma.detSession.create({
      data: {
        userId: input.userId,
        mode: "MOCK",
        targetCount: MOCK_ORDER.length,
        currentDifficulty: "CORE",
        plan: MOCK_ORDER as unknown as Prisma.InputJsonValue,
      },
    });
    const ok = await createStepAttempt({
      userId: input.userId,
      sessionId: session.id,
      step: 0,
      taskType: MOCK_ORDER[0],
      difficulty: "CORE",
      genre: mockGenreFor(MOCK_ORDER, 0),
    });
    if (!ok) {
      await prisma.detSession.delete({ where: { id: session.id } });
      return null;
    }
    return session.id;
  }

  const taskType = input.taskType;
  if (!taskType) return null;
  const def = DET_TASKS[taskType];
  // RR-419 (DET-02): Read and Select is ONE run per session — the run itself shows 15–18 words one at a time and adapts by band.
  const targetCount = taskType === "READ_AND_SELECT" ? 1 : def.scoringMode === "DETERMINISTIC" ? ADAPTIVE_OBJECTIVE_STEPS : 1;
  const startDifficulty = await pickAdaptiveStart(input.userId, taskType);
  const session = await prisma.detSession.create({
    data: {
      userId: input.userId,
      mode: "ADAPTIVE",
      taskType,
      targetCount,
      currentDifficulty: startDifficulty,
    },
  });
  const ok = await createStepAttempt({
    userId: input.userId,
    sessionId: session.id,
    step: 0,
    taskType,
    difficulty: startDifficulty,
  });
  if (!ok) {
    await prisma.detSession.delete({ where: { id: session.id } });
    return null;
  }
  return session.id;
}

export async function getSessionView(sessionId: string, userId: string) {
  return prisma.detSession.findFirst({
    where: { id: sessionId, userId },
    include: {
      attempts: { include: { item: true }, orderBy: { sessionStep: "asc" } },
    },
  });
}

export async function advanceSession(sessionId: string, userId: string): Promise<void> {
  const session = await prisma.detSession.findFirst({
    where: { id: sessionId, userId },
    include: { attempts: true },
  });
  if (!session || session.status === "COMPLETED") return;

  const current = session.attempts.find((a) => a.sessionStep === session.currentStep);
  if (!current || current.status !== "SCORED") return; // can't advance until scored

  const nextStep = session.currentStep + 1;
  if (nextStep >= session.targetCount) {
    await prisma.detSession.update({
      where: { id: session.id },
      data: { status: "COMPLETED", completedAt: new Date() },
    });
    return;
  }

  let nextTask: DetTaskType;
  let nextDifficulty: DetDifficulty;
  let genre: IRGenre | undefined;
  if (session.mode === "MOCK") {
    const plan = (session.plan as DetTaskType[] | null) ?? MOCK_ORDER;
    nextTask = plan[nextStep];
    nextDifficulty = "CORE";
    genre = mockGenreFor(plan, nextStep);
  } else {
    if (!session.taskType) return;
    nextTask = session.taskType;
    nextDifficulty = adaptDifficulty(session.currentDifficulty, fractionOf(current));
  }

  const ok = await createStepAttempt({
    userId,
    sessionId: session.id,
    step: nextStep,
    taskType: nextTask,
    difficulty: nextDifficulty,
    excludeIds: session.attempts.map((a) => a.itemId),
    genre,
  });
  await prisma.detSession.update({
    where: { id: session.id },
    data: {
      currentStep: nextStep,
      currentDifficulty: nextDifficulty,
      // If no item exists for the next step, end the run gracefully.
      ...(ok ? {} : { status: "COMPLETED", completedAt: new Date() }),
    },
  });
}

export { aggregateSession } from "@/lib/det/session-aggregate";
