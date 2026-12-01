/**
 * Every kind of learner data the cloud sync carries, each bound to its store on this device.
 * One kind is one row in `public.user_data` (see supabase/migrations/001_user_sync.sql, and 002 for
 * `deck` and `steps`).
 *
 * localStorage stays the source of truth: the app reads and writes it as before, and the sync
 * notices writes through `storage.subscribe`, merges with the cloud and writes back the result.
 */
import { applyAppearance, savedAppearance } from './theme';
import { mergeProgress, parseProgress, progressStore, sameProgress, type Progress } from './progress';
import { parseReview, reviewStore, type ReviewState } from './review';
import { BOOKMARK_CLEARED_KEY, readBookmark, refreshBookmark, type Bookmark } from './recitation';
import { storage } from './storage';
import { deckStore, mergeDeck, parseDeck, type Deck } from './deck';
import { mergeSteps, parseSteps, stepsStore, type Steps } from './steps';
import {
  bookmarksStore,
  favouritesStore,
  goalsStore,
  notesStore,
  parseGoals,
  parseLww,
  parseProfile,
  profileStore,
  type Goals,
  type LwwMap,
  type Profile,
} from './userdata';
import { mergeBookmark, mergeGoals, mergeLww, mergePrefs, mergeProfile, mergeReview, sameJson, type BookmarkDoc, type Prefs } from './merge';

export const KINDS = ['progress', 'review', 'recitation', 'prefs', 'goals', 'favourites', 'bookmarks', 'notes', 'profile', 'deck', 'steps'] as const;
export type Kind = (typeof KINDS)[number];

export type Domain<T> = {
  kind: Kind;
  /** localStorage keys (without prefix) whose writes mean this kind changed. */
  keys: string[];
  read: () => T;
  write: (v: T) => void;
  parse: (x: unknown) => T | null;
  merge: (a: T, b: T) => T;
  same: (a: T, b: T) => boolean;
};

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);

/** Reader and appearance settings that follow the learner. The interface language stays per device. */
export const PREF_KEYS = ['theme', 'surface', 'autoplay', 'wholeQuran', 'translation', 'tajwid', 'qsize', 'translationEdition.fr', 'translationEdition.en'];
const PREFS_AT = 'prefs.at';

let applying = 0;
/** Writes done by the sync itself: they must not count as new local changes. */
export function applyingRemote<T>(fn: () => T): T {
  applying++;
  try {
    return fn();
  } finally {
    applying--;
  }
}
export const isApplyingRemote = () => applying > 0;

// Remember when a setting last changed on this device, so the newest settings win on merge.
storage.subscribe((key) => {
  if (!applying && PREF_KEYS.includes(key)) storage.set(PREFS_AT, String(Date.now()));
});

const progress: Domain<Progress> = {
  kind: 'progress',
  keys: ['progress.v1'],
  read: () => progressStore.get(),
  write: (v) => progressStore.replace(v),
  parse: (x) => {
    try {
      return parseProgress(x);
    } catch {
      return null;
    }
  },
  merge: mergeProgress,
  same: sameProgress,
};

const review: Domain<ReviewState> = {
  kind: 'review',
  keys: ['review.v1'],
  read: () => reviewStore.get(),
  write: (v) => reviewStore.replace(v),
  parse: (x) => (isObj(x) && x.version === 1 ? parseReview(x) : null),
  merge: mergeReview,
  same: sameJson,
};

function parseBookmarkDoc(x: unknown): BookmarkDoc | null {
  if (!isObj(x) || typeof x.at !== 'number') return null;
  const b = x.bookmark;
  if (b === null) return { bookmark: null, at: x.at };
  if (isObj(b) && Number.isInteger(b.surah) && Number.isInteger(b.ayah) && ['surah', 'quran', 'single'].includes(String(b.mode)))
    return { bookmark: { surah: Number(b.surah), ayah: Number(b.ayah), mode: b.mode as Bookmark['mode'], at: Number(b.at) || x.at }, at: x.at };
  return null;
}

const recitation: Domain<BookmarkDoc> = {
  kind: 'recitation',
  keys: ['recitation.v1', BOOKMARK_CLEARED_KEY],
  read: () => {
    const b = readBookmark();
    return b ? { bookmark: b, at: b.at || 0 } : { bookmark: null, at: Number(storage.get(BOOKMARK_CLEARED_KEY)) || 0 };
  },
  write: (v) => {
    if (v.bookmark) storage.set('recitation.v1', JSON.stringify(v.bookmark));
    else {
      storage.remove('recitation.v1');
      storage.set(BOOKMARK_CLEARED_KEY, String(v.at));
    }
    refreshBookmark();
  },
  parse: parseBookmarkDoc,
  merge: mergeBookmark,
  same: sameJson,
};

const prefs: Domain<Prefs> = {
  kind: 'prefs',
  keys: [PREFS_AT],
  read: () => ({ values: Object.fromEntries(PREF_KEYS.map((k) => [k, storage.get(k)])), at: Number(storage.get(PREFS_AT)) || 0 }),
  write: (v) => {
    for (const k of PREF_KEYS) {
      const val = v.values[k];
      if (typeof val === 'string') storage.set(k, val);
      else storage.remove(k);
    }
    storage.set(PREFS_AT, String(v.at));
    applyAppearance(savedAppearance());
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('iqraharf:prefs'));
  },
  parse: (x) => {
    if (!isObj(x) || typeof x.at !== 'number' || !isObj(x.values)) return null;
    const values: Record<string, string | null> = {};
    for (const k of PREF_KEYS) {
      const val = x.values[k];
      values[k] = typeof val === 'string' && val.length <= 40 ? val : null;
    }
    return { values, at: x.at };
  },
  merge: mergePrefs,
  same: sameJson,
};

const goals: Domain<Goals> = {
  kind: 'goals',
  keys: [goalsStore.key],
  read: () => goalsStore.get(),
  write: (v) => goalsStore.replace(v),
  parse: (x) => (isObj(x) ? parseGoals(x) : null),
  merge: mergeGoals,
  same: sameJson,
};

function lww<T>(kind: Kind, store: { key: string; get: () => LwwMap<T>; replace: (v: LwwMap<T>) => void }, valid: (v: unknown) => v is T): Domain<LwwMap<T>> {
  return {
    kind,
    keys: [store.key],
    read: () => store.get(),
    write: (v) => store.replace(v),
    parse: (x) => (isObj(x) ? parseLww(x, valid) : null),
    merge: mergeLww,
    same: sameJson,
  };
}
const isText = (v: unknown): v is string => typeof v === 'string' && v.length <= 4000;
const isTrue = (v: unknown): v is true => v === true;

const profile: Domain<Profile> = {
  kind: 'profile',
  keys: [profileStore.key],
  read: () => profileStore.get(),
  write: (v) => profileStore.replace(v),
  parse: (x) => (isObj(x) ? parseProfile(x) : null),
  merge: mergeProfile,
  same: sameJson,
};

const deck: Domain<Deck> = {
  kind: 'deck',
  keys: [deckStore.key],
  read: () => deckStore.get(),
  write: (v) => deckStore.replace(v),
  parse: (x) => (isObj(x) && x.version === 1 ? parseDeck(x) : null),
  merge: mergeDeck,
  same: sameJson,
};

const steps: Domain<Steps> = {
  kind: 'steps',
  keys: [stepsStore.key],
  read: () => stepsStore.get(),
  write: (v) => stepsStore.replace(v),
  parse: (x) => (isObj(x) && x.version === 1 ? parseSteps(x) : null),
  merge: mergeSteps,
  same: sameJson,
};

export const DOMAINS: Domain<unknown>[] = [
  progress,
  review,
  recitation,
  prefs,
  goals,
  lww('favourites', favouritesStore, isTrue),
  lww('bookmarks', bookmarksStore, isText),
  lww('notes', notesStore, isText),
  profile,
  deck,
  steps,
] as Domain<unknown>[];

/** The kinds a localStorage write touches. */
export function kindsForKey(key: string): Kind[] {
  return DOMAINS.filter((d) => d.keys.includes(key)).map((d) => d.kind);
}
