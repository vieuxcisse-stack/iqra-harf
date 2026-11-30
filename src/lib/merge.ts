/**
 * How two copies of each kind of learner data are combined (this device and the cloud, or two
 * devices through the cloud). All pure, so they are unit-tested on their own.
 *
 * The rule throughout: never lose work. Learning data keeps the furthest point either copy
 * reached; settings and single values keep the most recent change.
 */
import type { Bookmark } from './recitation';
import type { ReviewItem, ReviewState } from './review';
import { trimLog, type Goals, type LwwMap, type Profile } from './userdata';

export { mergeProgress, sameProgress } from './progress';

const json = (x: unknown) => JSON.stringify(x, (_k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v));
/** Deep equality for plain JSON data, ignoring key order. */
export const sameJson = (a: unknown, b: unknown) => json(a) === json(b);

/**
 * Review (Leitner boxes): an item in both copies keeps the higher box (with its due date) and
 * the higher miss count. An item in only one copy is kept: a copy cannot tell "learned" from
 * "never missed", and one review too many is better than a lost one.
 */
export function mergeReview(a: ReviewState, b: ReviewState): ReviewState {
  const items: Record<string, ReviewItem> = { ...a.items };
  for (const [k, y] of Object.entries(b.items)) {
    const x = items[k];
    if (!x) {
      items[k] = y;
      continue;
    }
    const win = y.box > x.box || (y.box === x.box && y.due > x.due) ? y : x;
    items[k] = { ...win, misses: Math.max(x.misses, y.misses) };
  }
  return { version: 1, items };
}

/** The recitation bookmark, or the time it was cleared. */
export type BookmarkDoc = { bookmark: Bookmark | null; at: number };

/** The most recent listening position wins, and so does a more recent "cleared". */
export function mergeBookmark(a: BookmarkDoc, b: BookmarkDoc): BookmarkDoc {
  return b.at > a.at ? b : a;
}

/** Reader and appearance settings, as raw localStorage values, with the time of the last change. */
export type Prefs = { values: Record<string, string | null>; at: number };

/** The device where settings were changed last wins, as a whole set. */
export function mergePrefs(a: Prefs, b: Prefs): Prefs {
  return b.at > a.at ? b : a;
}

/** The goal set most recently wins; for each day, the higher verse count is kept. */
export function mergeGoals(a: Goals, b: Goals): Goals {
  const log: Record<string, number> = { ...a.log };
  for (const [d, n] of Object.entries(b.log)) log[d] = Math.max(log[d] ?? 0, n);
  const goal = b.at > a.at ? b : a;
  return { version: 1, daily: goal.daily, at: goal.at, log: trimLog(log) };
}

/** Favourites, bookmarks and notes: per key, the most recent change wins (removals included). */
export function mergeLww<T>(a: LwwMap<T>, b: LwwMap<T>): LwwMap<T> {
  const items = { ...a.items };
  for (const [k, y] of Object.entries(b.items)) {
    const x = items[k];
    if (!x || y.at > x.at) items[k] = y;
  }
  return { version: 1, items };
}

/** A name typed on this device wins over an older one, and any name wins over none. */
export function mergeProfile(a: Profile, b: Profile): Profile {
  if (!a.name) return b.name ? b : a;
  if (!b.name) return a;
  return b.at > a.at ? b : a;
}

export type Reconciled<T> = {
  merged: T;
  /** The device copy changed and must be written. */
  writeLocal: boolean;
  /** The cloud copy is missing or out of date and must be uploaded. */
  push: boolean;
};

/**
 * One step of a sync for one kind of data. `remote` is the raw cloud value (undefined when the
 * cloud has no row yet, or when it cannot be read, in which case the device copy wins).
 */
export function reconcile<T>(
  local: T,
  remote: unknown,
  d: { parse: (x: unknown) => T | null; merge: (a: T, b: T) => T; same: (a: T, b: T) => boolean },
): Reconciled<T> {
  const r = remote === undefined ? null : d.parse(remote);
  if (r === null) return { merged: local, writeLocal: false, push: true };
  const merged = d.merge(local, r);
  return { merged, writeLocal: !d.same(merged, local), push: !d.same(merged, r) };
}
