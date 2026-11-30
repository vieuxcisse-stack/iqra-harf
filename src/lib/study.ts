/**
 * The learner's own study notebook: favourites, bookmarks and personal notes, plus the daily
 * reminder. The data itself lives in the synced stores of userdata.ts (`favourites.v1`,
 * `bookmarks.v1`, `notes.v1`); this module only reads, sorts and searches it, so it stays pure
 * and testable.
 *
 * Entry keys (unchanged from PR #10): a verse is `2:255`, a tajwīd rule card is `t:<slug>`.
 * Surahs (`s:36`) and lessons (`l:<id>`) were reserved too and are shown if present.
 */
import { useSyncExternalStore } from 'react';
import { docStore, type LwwMap } from './userdata';

export type StudyRef =
  | { type: 'verse'; surah: number; ayah: number }
  | { type: 'rule'; slug: string }
  | { type: 'surah'; surah: number }
  | { type: 'lesson'; id: string };

export const verseKey = (surah: number, ayah: number) => `${surah}:${ayah}`;
export const ruleKey = (slug: string) => `t:${slug}`;

export function parseKey(k: string): StudyRef | null {
  let m = /^(\d{1,3}):(\d{1,3})$/.exec(k);
  if (m) {
    const surah = Number(m[1]);
    const ayah = Number(m[2]);
    return surah >= 1 && surah <= 114 && ayah >= 1 && ayah <= 286 ? { type: 'verse', surah, ayah } : null;
  }
  if ((m = /^t:([a-z0-9-]+)$/.exec(k))) return { type: 'rule', slug: m[1] };
  if ((m = /^s:(\d{1,3})$/.exec(k))) return Number(m[1]) >= 1 && Number(m[1]) <= 114 ? { type: 'surah', surah: Number(m[1]) } : null;
  if ((m = /^l:(.+)$/.exec(k))) return { type: 'lesson', id: m[1] };
  return null;
}

/** One live entry (removed ones are left out). */
export type Entry<T> = { key: string; ref: StudyRef; value: T; at: number };

export function liveEntries<T>(map: LwwMap<T>): Entry<T>[] {
  const out: Entry<T>[] = [];
  for (const [key, e] of Object.entries(map.items)) {
    if (e.v === null) continue;
    const ref = parseKey(key);
    if (ref) out.push({ key, ref, value: e.v, at: e.at });
  }
  return out;
}

export const SORTS = ['newest', 'oldest', 'name', 'mushaf'] as const;
export type Sort = (typeof SORTS)[number];

/**
 * Muṣḥaf order: verses and surahs by surah then verse number; rule cards after them, by card
 * number; lessons last. `ruleIndex` gives a card's number (1 to 26).
 */
function mushafRank(r: StudyRef, ruleIndex: (slug: string) => number): number[] {
  if (r.type === 'verse') return [0, r.surah, r.ayah];
  if (r.type === 'surah') return [0, r.surah, 0];
  if (r.type === 'rule') return [1, ruleIndex(r.slug), 0];
  return [2, 0, 0];
}

/**
 * Sorts entries for the Favourites view. `name` gives the title used for the alphabetical sort
 * (the surah's transliterated name, or the rule's title in the interface language); ties fall
 * back to muṣḥaf order, so two verses of the same surah stay in verse order.
 */
export function sortEntries<T>(list: Entry<T>[], sort: Sort, name: (r: StudyRef) => string, ruleIndex: (slug: string) => number, locale = 'en'): Entry<T>[] {
  const coll = new Intl.Collator(locale, { sensitivity: 'base', ignorePunctuation: true });
  const byMushaf = (a: Entry<T>, b: Entry<T>) => {
    const x = mushafRank(a.ref, ruleIndex);
    const y = mushafRank(b.ref, ruleIndex);
    return x[0] - y[0] || x[1] - y[1] || x[2] - y[2] || (a.key < b.key ? -1 : 1);
  };
  const out = [...list];
  if (sort === 'newest') out.sort((a, b) => b.at - a.at || byMushaf(a, b));
  else if (sort === 'oldest') out.sort((a, b) => a.at - b.at || byMushaf(a, b));
  else if (sort === 'name') out.sort((a, b) => coll.compare(fold(name(a.ref)), fold(name(b.ref))) || byMushaf(a, b));
  else out.sort(byMushaf);
  return out;
}

/** Lower case, no accents, no ʿ ʾ or hyphens: "Al-Fātiḥa" sorts like "alfatiha", as written, article included. */
export const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ'’ʿʾ‘-]/g, '')
    .toLowerCase()
    .trim();

/** Notes that match every word typed, in the note itself, the surah name or the reference. */
export function searchNotes<T extends string>(list: Entry<T>[], q: string, label: (r: StudyRef) => string): Entry<T>[] {
  const words = q
    .split(/\s+/)
    .map((w) => w.normalize('NFD').replace(/[̀-ͯ'’ʿʾ‘-]/g, '').toLowerCase())
    .filter(Boolean);
  if (!words.length) return list;
  return list.filter((e) => {
    const hay = `${e.value} ${label(e.ref)} ${e.key}`.normalize('NFD').replace(/[̀-ͯ'’ʿʾ‘-]/g, '').toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}

/** The first `max` words of a verse, with an ellipsis when cut, so a long verse never fills the screen. */
export function excerpt(text: string, max = 16): string {
  const words = text.trim().split(/\s+/);
  return words.length <= max ? text.trim() : `${words.slice(0, max).join(' ')} …`;
}

/* ------------------------------------------------------------------ note editor */

let noteOpen: string | null = null;
const noteListeners = new Set<() => void>();
/** Opens the note editor (mounted once in the layout) for one entry key. */
export const noteDialog = {
  open(key: string) {
    noteOpen = key;
    noteListeners.forEach((l) => l());
  },
  close() {
    noteOpen = null;
    noteListeners.forEach((l) => l());
  },
};
export const useNoteDialog = () =>
  useSyncExternalStore(
    (l) => (noteListeners.add(l), () => void noteListeners.delete(l)),
    () => noteOpen,
    () => null,
  );

/* ------------------------------------------------------------------ daily reminder */

/**
 * The daily reminder (`reminder.v1`), kept on this device only: the time of day belongs to the
 * device's clock and to its notification permission, so it is not synced.
 */
export type Reminder = {
  version: 1;
  on: boolean;
  /** Local time, HH:MM. */
  time: string;
  /** Local day (YYYY-MM-DD) when the in-app banner was last dismissed. */
  dismissed: string;
  /** Local day when a notification was last shown. */
  notified: string;
};

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

export function parseReminder(x: unknown): Reminder {
  const r = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
  return {
    version: 1,
    on: r.on === true,
    time: typeof r.time === 'string' && TIME.test(r.time) ? r.time : '19:00',
    dismissed: typeof r.dismissed === 'string' && DAY.test(r.dismissed) ? r.dismissed : '',
    notified: typeof r.notified === 'string' && DAY.test(r.notified) ? r.notified : '',
  };
}

export const reminderStore = (() => {
  const s = docStore('reminder.v1', parseReminder);
  return {
    ...s,
    update(p: Partial<Reminder>) {
      s.replace({ ...s.get(), ...p });
    },
  };
})();
export const useReminder = () => useSyncExternalStore(reminderStore.subscribe, reminderStore.get, reminderStore.get);

/** The reminder time today, as a Date. */
export function reminderAt(r: Reminder, now = new Date()): Date {
  const [h, m] = r.time.split(':').map(Number);
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m, 0, 0);
}

/**
 * Whether to remind now: the reminder is on, its time has passed today, it was not dismissed
 * today, and today's reading is not done (the target is not met, or nothing was read without one).
 */
export function reminderDue(r: Reminder, goal: number, today: number, day: string, now = new Date()): boolean {
  if (!r.on || r.dismissed === day) return false;
  if (now < reminderAt(r, now)) return false;
  return goal > 0 ? today < goal : today === 0;
}

/* ------------------------------------------------------------------ sharing */

export const SITE_URL = 'https://iqraharf.wise2know.com';

export type ShareResult = 'shared' | 'copied' | 'cancelled' | 'failed';

/**
 * Opens the system share sheet where there is one (phones, Safari, Edge), else copies the link.
 * A learner closing the sheet is not an error.
 */
export async function shareSite(data: { title: string; text: string; url?: string }, nav: Navigator | undefined = typeof navigator === 'undefined' ? undefined : navigator): Promise<ShareResult> {
  const url = data.url ?? SITE_URL;
  const payload = { title: data.title, text: data.text, url };
  if (nav?.share && (!nav.canShare || nav.canShare(payload))) {
    try {
      await nav.share(payload);
      return 'shared';
    } catch (e) {
      if ((e as DOMException)?.name === 'AbortError') return 'cancelled';
      // Refused: a desktop browser that exposes share() but blocks it, or a phone that still
      // thinks the previous share is open ("InvalidStateError" after coming back from WhatsApp).
      // Fall back to copying; the card keeps the link and the other buttons on screen.
    }
  }
  return (await copyText(url, nav)) ? 'copied' : 'failed';
}

export async function copyText(text: string, nav: Navigator | undefined = typeof navigator === 'undefined' ? undefined : navigator): Promise<boolean> {
  try {
    if (nav?.clipboard?.writeText) {
      await nav.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* try the old way below */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

/** A WhatsApp link that opens the app (or WhatsApp Web) with the message and the address filled in. */
export const whatsappUrl = (text: string, url = SITE_URL) => `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`;

/** Whether this browser has a share sheet (decides the button's label). */
export const canShareNatively = () => typeof navigator !== 'undefined' && typeof navigator.share === 'function';
