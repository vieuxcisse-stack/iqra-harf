import { useSyncExternalStore } from 'react';
import { findLesson } from '../content/curriculum';
import { ALL_LETTERS } from '../content/letters';
import type { Question, QuizSpec } from '../types';
import { localDay } from './progress';
import { letterQuestion, mulberry32, shuffleChoices, syllableQuestion, type Rng } from './quiz';
import { storage } from './storage';

/**
 * Review: quiz items a learner got wrong come back on later days until they are answered
 * right several times (a simple Leitner box). Stored on this device only.
 *
 * Item keys:
 * - `letter:<letterId>`
 * - `syl:<letterId>:<vowel>`
 * - `q:<lessonId>:<questionId>` for a hand-written lesson question
 */
export type ReviewItem = {
  /** 0 = just missed. Each right answer moves it up a box; past the last box it is learned. */
  box: number;
  /** Local date (YYYY-MM-DD) from which it is due again. */
  due: string;
  misses: number;
};

export type ReviewState = { version: 1; items: Record<string, ReviewItem> };

/** Days to wait after a right answer, by box. Leaving the last box means the item is learned. */
export const INTERVALS = [1, 2, 4, 8];
const KEY = 'review.v1';

const empty = (): ReviewState => ({ version: 1, items: {} });

export function parseReview(data: unknown): ReviewState {
  if (!data || typeof data !== 'object' || (data as ReviewState).version !== 1) return empty();
  const items: Record<string, ReviewItem> = {};
  for (const [k, v] of Object.entries((data as ReviewState).items ?? {})) {
    if (!v || typeof v !== 'object' || typeof k !== 'string') continue;
    const box = Math.max(0, Math.min(INTERVALS.length - 1, Math.floor(Number(v.box) || 0)));
    const due = /^\d{4}-\d{2}-\d{2}$/.test(String(v.due)) ? String(v.due) : '1970-01-01';
    items[k] = { box, due, misses: Math.max(1, Math.floor(Number(v.misses) || 1)) };
  }
  return { version: 1, items };
}

function load(): ReviewState {
  try {
    return parseReview(JSON.parse(storage.get(KEY) ?? 'null'));
  } catch {
    return empty();
  }
}

const addDays = (day: string, n: number) => {
  const [y, m, d] = day.split('-').map(Number);
  return localDay(new Date(y, m - 1, d + n));
};

/** The next state after one answer. Pure, so it can be tested. */
export function answer(state: ReviewState, key: string, right: boolean, now = new Date()): ReviewState {
  const today = localDay(now);
  const items = { ...state.items };
  const prev = items[key];
  if (!right) {
    items[key] = { box: 0, due: today, misses: (prev?.misses ?? 0) + 1 };
  } else if (prev) {
    // Only counts once it is due: answering it again the same day does not rush it through.
    if (prev.due > today) return state;
    if (prev.box + 1 >= INTERVALS.length) delete items[key];
    else items[key] = { ...prev, box: prev.box + 1, due: addDays(today, INTERVALS[prev.box]) };
  } else {
    return state;
  }
  return { version: 1, items };
}

export function dueKeys(state: ReviewState, now = new Date()): string[] {
  const today = localDay(now);
  return Object.entries(state.items)
    .filter(([, v]) => v.due <= today)
    .sort(([, a], [, b]) => a.box - b.box || b.misses - a.misses || a.due.localeCompare(b.due))
    .map(([k]) => k);
}

let state = load();
const listeners = new Set<() => void>();
const commit = (next: ReviewState) => {
  if (next === state) return;
  state = next;
  storage.set(KEY, JSON.stringify(state));
  listeners.forEach((l) => l());
};

export const reviewStore = {
  get: () => state,
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  answer(key: string, right: boolean, now?: Date) {
    commit(answer(state, key, right, now));
  },
  reset() {
    commit(empty());
  },
  /** Puts in a whole state, e.g. after merging with the cloud copy. */
  replace(next: ReviewState) {
    commit(parseReview(next));
  },
  reload() {
    state = load();
    listeners.forEach((l) => l());
  },
};

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === 'iqraharf.' + KEY) reviewStore.reload();
  });
}

export function useReview(): ReviewState {
  return useSyncExternalStore(reviewStore.subscribe, reviewStore.get, reviewStore.get);
}

/** The review key of a quiz question, or null when it cannot be asked again on its own. */
export function itemKey(q: Question, lessonId: string): string | null {
  if (q.item) return q.item;
  return lessonId ? `q:${lessonId}:${q.id}` : null;
}

function findManual(spec: QuizSpec, id: string): Question | undefined {
  if (spec.kind === 'manual') return spec.questions.find((q) => q.id === id);
  if (spec.kind === 'mixed')
    for (const p of spec.parts) {
      const q = findManual(p, id);
      if (q) return q;
    }
  return undefined;
}

const ALL = ALL_LETTERS.map((l) => l.id);

/** Builds a fresh question for a review key, or null if the key no longer matches the course. */
export function questionFor(key: string, rng: Rng, n: number): Question | null {
  const [kind, a, b] = key.split(':');
  let q: Question | undefined;
  if (kind === 'letter' && ALL.includes(a)) q = letterQuestion(a, ALL, rng, n);
  else if (kind === 'syl' && ALL.includes(a) && b) q = syllableQuestion(a, [b as never], ALL, rng, n);
  else if (kind === 'q') {
    const found = findLesson(a)?.lesson.quiz;
    q = found && findManual(found, key.slice(`q:${a}:`.length));
    if (q) q = { ...q, item: key };
  }
  return q ? shuffleChoices(q, rng) : null;
}

/** Today's review session: due items first, at most `max`. */
export function buildReview(state: ReviewState, max = 12, rng: Rng = Math.random, now = new Date()): Question[] {
  const out: Question[] = [];
  for (const key of dueKeys(state, now)) {
    if (out.length >= max) break;
    const q = questionFor(key, rng, out.length);
    if (q) out.push(q);
  }
  return out;
}

export { mulberry32 };
