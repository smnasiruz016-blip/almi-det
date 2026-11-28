/**
 * RR-419 · compare the TARGET (build.ts) with what the database holds NOW, row by row, and decide for each change:
 *   apply    the row is still exactly what the 27 Nov export recorded (or, for a new row/clip, it is not there yet)
 *   already  the row already equals the target (a second run finds nothing to do)
 *   blocked  the row is neither: someone changed it after the export. It is NOT written, and the run says so.
 * Pure: the caller hands in the rows it read. The owner's script and the tests share this one function.
 */
import { canon, fieldsOf, sameFields, type AudioRow, type Fields, type Gap, type Row, type Target } from "./build";

export type LiveItem = Row;
export type LiveAudio = { itemId: string; seg: number; audioUrl: string; voice: string; durationSec: number; chars: number };
export type Status = "apply" | "already" | "blocked";
export type ItemDecision = { gap: Gap; kind: "update" | "create"; id: string; taskType: string; title: string; status: Status; reason?: string; to: Fields; row?: Row; why: string[] };
export type AudioDecision = { a: AudioRow; status: Status; reason?: string };

/** Clips that failed the offline listen check: their item stays (or becomes) inactive, and the clip is not pointed to. */
export type ListenFailures = Set<string>; // "itemId/seg"

export function decide(t: Target, live: LiveItem[], liveAudio: LiveAudio[], failed: ListenFailures = new Set()) {
  const byId = new Map(live.map((r) => [r.id, r]));
  const failedItems = new Set([...failed].map((k) => k.split("/")[0]));
  const items: ItemDecision[] = [];

  for (const u of t.updates) {
    const l = byId.get(u.id);
    const to = failedItems.has(u.id) ? { ...u.to, active: false } : u.to;
    const why = failedItems.has(u.id) ? [...u.why, "DET-11 a clip failed the listen check: kept INACTIVE"] : u.why;
    if (!l) { items.push({ gap: u.gap, kind: "update", id: u.id, taskType: u.taskType, title: u.title, status: "blocked", reason: "the row is not in the database", to, why }); continue; }
    const now = fieldsOf(l);
    const status: Status = sameFields(now, to) ? "already" : sameFields(now, u.from) ? "apply" : "blocked";
    const diff = status === "blocked" ? (["title", "prompt", "payload", "guidanceNote", "timeLimitSeconds", "active"] as const).filter((k) => canon(now[k]) !== canon(u.from[k])).join(", ") : "";
    items.push({ gap: u.gap, kind: "update", id: u.id, taskType: u.taskType, title: u.title, status, reason: status === "blocked" ? `now differs from the 27 Nov export (${diff})` : undefined, to, why });
  }
  for (const c of t.creates) {
    const row = failedItems.has(c.row.id) ? { ...c.row, active: false } : c.row;
    const l = byId.get(c.row.id);
    const status: Status = !l ? "apply" : sameFields(fieldsOf(l), fieldsOf(row)) && l.taskType === row.taskType && l.difficulty === row.difficulty && l.topicTag === row.topicTag ? "already" : "blocked";
    items.push({ gap: c.gap, kind: "create", id: row.id, taskType: row.taskType, title: row.title, status, reason: status === "blocked" ? "a row with this id exists and is different" : undefined, to: fieldsOf(row), row, why: [c.gap] });
  }

  const blockedItems = new Set(items.filter((i) => i.status === "blocked").map((i) => i.id));
  const audioNow = new Map(liveAudio.map((a) => [`${a.itemId}|${a.seg}`, a]));
  const audio: AudioDecision[] = t.audio.map((a) => {
    const k = `${a.itemId}/${a.seg}`;
    if (failed.has(k)) return { a, status: "blocked", reason: "failed the offline listen check" };
    if (blockedItems.has(a.itemId)) return { a, status: "blocked", reason: "its item is blocked" };
    const now = audioNow.get(`${a.itemId}|${a.seg}`);
    if (now && now.audioUrl === a.audioUrl && now.voice === a.voice) return { a, status: "already" };
    if (!now && !a.from) return { a, status: "apply" };
    if (now && a.from && now.audioUrl === a.from.audioUrl && now.voice === a.from.voice) return { a, status: "apply" };
    return { a, status: "blocked", reason: now ? "the live clip is not the one in the 27 Nov export" : "the clip in the 27 Nov export is missing" };
  });

  // active per task type: the database now, and after this run's "apply" decisions
  const count = (rows: Iterable<{ taskType: string; active: boolean }>) => {
    const o: Record<string, number> = {};
    for (const r of rows) if (r.active) o[r.taskType] = (o[r.taskType] ?? 0) + 1;
    return o;
  };
  const after = new Map(live.map((r) => [r.id, { taskType: r.taskType, active: r.active }]));
  for (const d of items) if (d.status === "apply") after.set(d.id, { taskType: d.taskType, active: d.to.active });
  return { items, audio, activeBefore: count(live), activeAfter: count(after.values()) };
}

export type Decision = ReturnType<typeof decide>;

export function tally(d: Decision) {
  const byGap: Record<string, Record<Status, number>> = {};
  const bump = (g: string, s: Status) => ((byGap[g] ??= { apply: 0, already: 0, blocked: 0 })[s]++);
  for (const i of d.items) {
    const gaps = new Set(i.why.map((w) => w.split(" ")[0]));
    for (const g of gaps) bump(g, i.status);
  }
  for (const a of d.audio) bump("DET-11", a.status);
  return byGap;
}
