// RR-460 · the learner's sweep: which item of a task type a learner gets next.
//
// Before RR-460 pickItemId() drew Math.random() from the difficulty pool and only excluded the items of the CURRENT session, so a
// learner could be served the same passage on two consecutive days while most of the bank stayed unseen.
//
// Now: an item this learner has been served fewer times always comes first, so no item repeats until every active item of the
// type has been served to this learner (then the next round starts). Among the least-served items the wanted difficulty pool
// (and, for the mock's Interactive Reading steps, the wanted genre) is preferred; the order inside that set is the learner's own
// (a stable hash of learner + item), so two learners walk the bank in different orders and a reload does not reshuffle it.
// Pure: no database here; src/lib/det/session.ts feeds it the candidates and this learner's serve counts.

export type PickCandidate = { id: string; difficulty: string; genre?: string | null };

/** FNV-1a: a small stable hash, enough for a per-learner order (not security). */
export function learnerOrderKey(userId: string, itemId: string): number {
  let h = 0x811c9dc5;
  const s = `${userId}\u0000${itemId}`;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

export function pickForLearner(input: {
  userId: string;
  candidates: readonly PickCandidate[];
  /** How many times this learner has been served each item (absent = never). */
  served: ReadonlyMap<string, number>;
  difficulty?: string;
  genre?: string;
}): string | null {
  const { userId, candidates, served } = input;
  if (candidates.length === 0) return null;
  const count = (c: PickCandidate) => served.get(c.id) ?? 0;
  const least = Math.min(...candidates.map(count));
  let pool = candidates.filter((c) => count(c) === least);
  if (input.genre) {
    const g = pool.filter((c) => c.genre === input.genre);
    if (g.length) pool = g;
  }
  if (input.difficulty) {
    const d = pool.filter((c) => c.difficulty === input.difficulty);
    if (d.length) pool = d;
  }
  const sorted = [...pool].sort((a, b) => learnerOrderKey(userId, a.id) - learnerOrderKey(userId, b.id) || (a.id < b.id ? -1 : 1));
  return sorted[0].id;
}
