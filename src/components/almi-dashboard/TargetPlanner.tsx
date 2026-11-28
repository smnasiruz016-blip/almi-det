"use client";

// RR-419 (DET-18) · the learner's own target score and target date, next to the
// overall-range gauge. Product-neutral: scale, storage key and wording are props.
//
// The target is kept IN THIS BROWSER (localStorage), not in the database: adding
// a column would need a migration, and this product's build applies migrations
// to the live database. The page says so, so nobody expects it on another device.
//
// Every number shown is either what the learner typed or what the server
// computed from their scored practice. Nothing is invented: with no target set,
// no target appears; with no overall range, the gauge is empty and says why.

import { useEffect, useMemo, useState } from "react";
import { RangeGauge } from "./RangeGauge";

type Target = { score: number; date: string };

type Props = {
  storageKey: string;
  min: number;
  max: number;
  step: number;
  /** the overall practice range, or null while not every skill has evidence */
  overall: readonly [number, number] | null;
  /** e.g. "Practice all four skills to see your overall range (2 of 4 so far)." */
  overallMissingText: string;
  bandColor: string;
  targetColor: string;
  scaleName: string;
};

function readTarget(key: string): Target | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const t = JSON.parse(raw) as Partial<Target>;
    if (typeof t.score !== "number" || typeof t.date !== "string") return null;
    return { score: t.score, date: t.date };
  } catch {
    return null;
  }
}

function daysUntil(iso: string): number | null {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((d.getTime() - today.getTime()) / 86_400_000);
}

export function TargetPlanner({ storageKey, min, max, step, overall, overallMissingText, bandColor, targetColor, scaleName }: Props) {
  const [target, setTarget] = useState<Target | null>(null);
  const [editing, setEditing] = useState(false);
  const [score, setScore] = useState<number>(120);
  const [date, setDate] = useState<string>("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const t = readTarget(storageKey);
    setTarget(t);
    if (t) {
      setScore(t.score);
      setDate(t.date);
    }
    setLoaded(true);
  }, [storageKey]);

  const scores = useMemo(() => {
    const out: number[] = [];
    for (let s = min; s <= max; s += step) out.push(s);
    return out;
  }, [min, max, step]);

  const todayIso = useMemo(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }, []);

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!date) return;
    const t = { score, date };
    window.localStorage.setItem(storageKey, JSON.stringify(t));
    window.dispatchEvent(new Event("lv-target-changed")); // RR-421: the welcome banner shows the new target at once
    setTarget(t);
    setEditing(false);
  }

  function clear() {
    window.localStorage.removeItem(storageKey);
    window.dispatchEvent(new Event("lv-target-changed"));
    setTarget(null);
    setEditing(false);
  }

  const left = target ? daysUntil(target.date) : null;
  const center = overall ? `${overall[0]}–${overall[1]}` : "—";
  const gaugeTitle = overall
    ? `Overall practice range ${overall[0]} to ${overall[1]} on the ${scaleName}${target ? `, target ${target.score}` : ""}`
    : `No overall practice range yet${target ? `, target ${target.score}` : ""}`;

  let compare: string | null = null;
  if (target && overall) {
    if (target.score > overall[1]) compare = `Your target is ${target.score - overall[1]} above the top of your overall range.`;
    else if (target.score < overall[0]) compare = `Your overall range is already above your target.`;
    else compare = `Your target sits inside your overall range.`;
  }

  return (
    <div className="rounded-2xl border border-almi-bg-peach bg-almi-paper p-6">
      <div className="text-almi-ink">
        <RangeGauge
          min={min}
          max={max}
          range={overall}
          target={target?.score ?? null}
          bandColor={bandColor}
          targetColor={targetColor}
          title={gaugeTitle}
          centerText={center}
          caption={overall ? `Overall practice range · ${scaleName}` : overallMissingText}
        />
      </div>

      <div className="mt-4 border-t border-almi-bg-peach pt-4">
        {!loaded ? null : target && !editing ? (
          <div className="space-y-1 text-sm text-almi-text">
            <p>
              <span className="font-semibold text-almi-ink">Your target: {target.score}</span>
              {" by "}
              {new Date(`${target.date}T00:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}
              {left !== null && (left >= 0 ? ` · ${left} ${left === 1 ? "day" : "days"} left` : " · this date has passed")}
            </p>
            {compare && <p>{compare}</p>}
            <div className="flex gap-4 pt-1">
              <button type="button" onClick={() => setEditing(true)} className="min-h-[44px] text-sm font-semibold text-almi-accent-deep hover:underline">
                Change target
              </button>
              <button type="button" onClick={clear} className="min-h-[44px] text-sm text-almi-text-muted hover:underline">
                Remove
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={save} className="space-y-3">
            <p className="text-sm font-semibold text-almi-ink">{target ? "Change your target" : "Set your target"}</p>
            <div className="flex flex-wrap gap-3">
              <label className="flex flex-col text-xs text-almi-text">
                Target score
                <select
                  value={score}
                  onChange={(e) => setScore(Number(e.target.value))}
                  className="mt-1 min-h-[44px] rounded-lg border border-almi-bg-peach bg-almi-bg px-3 text-base text-almi-ink"
                >
                  {scores.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col text-xs text-almi-text">
                Test date
                <input
                  type="date"
                  required
                  min={todayIso}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="mt-1 min-h-[44px] rounded-lg border border-almi-bg-peach bg-almi-bg px-3 text-base text-almi-ink"
                />
              </label>
            </div>
            <div className="flex gap-3">
              <button type="submit" className="min-h-[44px] rounded-full bg-almi-accent px-5 text-sm font-semibold text-almi-ink hover:bg-almi-accent-deep">
                Save target
              </button>
              {target && (
                <button type="button" onClick={() => setEditing(false)} className="min-h-[44px] text-sm text-almi-text-muted hover:underline">
                  Cancel
                </button>
              )}
            </div>
            <p className="text-xs text-almi-text-muted">Saved in this browser only.</p>
          </form>
        )}
      </div>
    </div>
  );
}
