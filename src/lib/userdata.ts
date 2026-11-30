import { useSyncExternalStore } from 'react';
import { localDay } from './progress';
import { storage } from './storage';

/**
 * Smaller pieces of learner data, kept on this device first (localStorage) and backed up by the
 * cloud sync when the learner is signed in:
 *
 * - `goals.v1`: the daily reading goal (verses a day) and how many verses were heard each day;
 * - `favourites.v1`, `bookmarks.v1`, `notes.v1`: keyed by a verse (`2:255`), a surah (`s:36`) or a
 *   lesson (`l:<id>`). Each entry keeps the time it last changed, and a removed entry stays as an
 *   empty "tombstone", so that a removal on one device is not undone by an older copy elsewhere;
 * - `profile.v1`: the display name.
 */

/** One entry of a last-writer-wins map. `v: null` means removed at time `at`. */
export type LwwEntry<T> = { v: T | null; at: number };
export type LwwMap<T> = { version: 1; items: Record<string, LwwEntry<T>> };

export type Goals = {
  version: 1;
  /** Verses a day. 0 means no goal. */
  daily: number;
  /** When `daily` was last changed (ms). 0 means never. */
  at: number;
  /** Verses heard to the end, by local day (YYYY-MM-DD). */
  log: Record<string, number>;
};

export type Profile = { version: 1; name: string; at: number };

export const GOAL_CHOICES = [0, 5, 10, 20, 50];
/** The preset pills of the daily target; any other number from 1 to GOAL_MAX can be typed in. */
export const GOAL_PRESETS = [5, 10, 20];
export const GOAL_MAX = 1000;
/** Verses already counted today on this device (`goals.seen`), so a verse read and then heard counts once. */
const SEEN_KEY = 'goals.seen';
const LOG_DAYS = 120;
export const NAME_MAX = 60;

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const num = (x: unknown, fallback = 0) => (typeof x === 'number' && Number.isFinite(x) ? x : fallback);

export function parseLww<T>(data: unknown, valid: (v: unknown) => v is T): LwwMap<T> {
  const items: Record<string, LwwEntry<T>> = {};
  if (isObj(data) && data.version === 1 && isObj(data.items)) {
    for (const [k, e] of Object.entries(data.items)) {
      if (!isObj(e) || k.length > 40) continue;
      const v = e.v === null ? null : valid(e.v) ? e.v : undefined;
      if (v === undefined) continue;
      items[k] = { v, at: Math.max(0, num(e.at)) };
    }
  }
  return { version: 1, items };
}

export function parseGoals(data: unknown): Goals {
  const out: Goals = { version: 1, daily: 0, at: 0, log: {} };
  if (!isObj(data) || data.version !== 1) return out;
  out.daily = Math.max(0, Math.min(1000, Math.round(num(data.daily))));
  out.at = Math.max(0, num(data.at));
  if (isObj(data.log))
    for (const [d, n] of Object.entries(data.log))
      if (/^\d{4}-\d{2}-\d{2}$/.test(d) && num(n) > 0) out.log[d] = Math.min(100000, Math.round(num(n)));
  return out;
}

export function parseProfile(data: unknown): Profile {
  if (!isObj(data) || data.version !== 1) return { version: 1, name: '', at: 0 };
  return { version: 1, name: String(data.name ?? '').trim().slice(0, NAME_MAX), at: Math.max(0, num(data.at)) };
}

/** Keeps only the most recent days of the reading log, so the record stays small. */
export function trimLog(log: Record<string, number>, keep = LOG_DAYS): Record<string, number> {
  const days = Object.keys(log).sort().slice(-keep);
  return Object.fromEntries(days.map((d) => [d, log[d]]));
}

const isText = (v: unknown): v is string => typeof v === 'string' && v.length <= 4000;
const isTrue = (v: unknown): v is true => v === true;

/** A small store over one localStorage key, with the same shape as progressStore. */
export function docStore<T>(key: string, parse: (d: unknown) => T) {
  const load = () => {
    try {
      return parse(JSON.parse(storage.get(key) ?? 'null'));
    } catch {
      return parse(null);
    }
  };
  let state = load();
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((l) => l());
  const store = {
    key,
    get: () => state,
    subscribe(l: () => void) {
      listeners.add(l);
      return () => void listeners.delete(l);
    },
    replace(next: T) {
      state = parse(next);
      storage.set(key, JSON.stringify(state));
      notify();
    },
    reload() {
      state = load();
      notify();
    },
  };
  if (typeof window !== 'undefined')
    window.addEventListener('storage', (e) => {
      if (e.key === 'iqraharf.' + key) store.reload();
    });
  return store;
}

function lwwStore<T>(key: string, valid: (v: unknown) => v is T) {
  const s = docStore<LwwMap<T>>(key, (d) => parseLww(d, valid));
  return {
    ...s,
    /** Current value for a key (removed entries read as undefined). */
    value(k: string): T | undefined {
      return s.get().items[k]?.v ?? undefined;
    },
    set(k: string, v: T | null, now = Date.now()) {
      s.replace({ version: 1, items: { ...s.get().items, [k]: { v, at: now } } });
    },
  };
}

export const favouritesStore = (() => {
  const s = lwwStore('favourites.v1', isTrue);
  return { ...s, toggle: (k: string, now?: number) => s.set(k, s.value(k) ? null : true, now) };
})();

export const bookmarksStore = (() => {
  const s = lwwStore('bookmarks.v1', isText);
  /** A bookmark holds an optional short label. */
  return { ...s, toggle: (k: string, label = '', now?: number) => s.set(k, s.value(k) !== undefined ? null : label, now) };
})();

export const notesStore = (() => {
  const s = lwwStore('notes.v1', isText);
  return { ...s, write: (k: string, text: string, now?: number) => s.set(k, text.trim() ? text.slice(0, 4000) : null, now) };
})();

export const goalsStore = (() => {
  const s = docStore('goals.v1', parseGoals);
  return {
    ...s,
    setDaily(n: number, now = Date.now()) {
      s.replace({ ...s.get(), daily: n, at: now });
    },
    /**
     * Counts one verse read or heard today. With a `ref` (`2:255`), each verse counts at most once a
     * day on this device, whether it was read on screen, heard, or both. Returns whether it counted.
     */
    countVerse(ref?: string, now = new Date()): boolean {
      const g = s.get();
      const d = localDay(now);
      if (ref) {
        let seen: { day: string; refs: string[] } = { day: d, refs: [] };
        try {
          const x = JSON.parse(storage.get(SEEN_KEY) ?? 'null');
          if (isObj(x) && x.day === d && Array.isArray(x.refs)) seen = { day: d, refs: x.refs.filter((r): r is string => typeof r === 'string') };
        } catch {
          /* start a fresh day */
        }
        if (seen.refs.includes(ref)) return false;
        storage.set(SEEN_KEY, JSON.stringify({ day: d, refs: [...seen.refs, ref].slice(-2000) }));
      }
      s.replace({ ...g, log: trimLog({ ...g.log, [d]: (g.log[d] ?? 0) + 1 }) });
      return true;
    },
  };
})();

export const profileStore = (() => {
  const s = docStore('profile.v1', parseProfile);
  return {
    ...s,
    setName(name: string, now = Date.now()) {
      s.replace({ version: 1, name, at: now });
    },
  };
})();

export const useFavourites = () => useSyncExternalStore(favouritesStore.subscribe, favouritesStore.get, favouritesStore.get);
export const useBookmarks = () => useSyncExternalStore(bookmarksStore.subscribe, bookmarksStore.get, bookmarksStore.get);
export const useNotes = () => useSyncExternalStore(notesStore.subscribe, notesStore.get, notesStore.get);
export const useGoals = () => useSyncExternalStore(goalsStore.subscribe, goalsStore.get, goalsStore.get);
export const useProfile = () => useSyncExternalStore(profileStore.subscribe, profileStore.get, profileStore.get);

/**
 * Up to two initials for the avatar: the first letters of the first and last words of the name,
 * or, without a name, of the email's local part split on dots, dashes and underscores.
 */
export function initials(name: string, email = ''): string {
  const words = (s: string, sep: RegExp) => s.split(sep).map((w) => w.replace(/^[^\p{L}\p{N}]+/u, '')).filter(Boolean);
  let w = words(name.trim(), /\s+/);
  if (!w.length) w = words(email.split('@')[0] ?? '', /[._\-+\s]+/);
  if (!w.length) return '';
  const first = (s: string) => Array.from(s)[0].toLocaleUpperCase();
  return w.length === 1 ? first(w[0]) : first(w[0]) + first(w[w.length - 1]);
}
