import { useSyncExternalStore } from 'react';
import { storage } from './storage';

export type LessonProgress = {
  completed: boolean;
  /** Best quiz score, 0 to 100. */
  best: number;
  attempts: number;
  /** ISO date of the last attempt. */
  last: string;
};

export type Progress = {
  version: 1;
  lessons: Record<string, LessonProgress>;
  /** Days (YYYY-MM-DD, local time) on which the learner finished a quiz. */
  days: string[];
  updatedAt: string;
};

export const PASS_MARK = 70;
const KEY = 'progress.v1';

const empty = (): Progress => ({ version: 1, lessons: {}, days: [], updatedAt: new Date(0).toISOString() });

function load(): Progress {
  const raw = storage.get(KEY);
  if (!raw) return empty();
  try {
    return parseProgress(JSON.parse(raw));
  } catch {
    return empty();
  }
}

/** Validates data coming from storage or an imported file. Throws on bad input. */
export function parseProgress(data: unknown): Progress {
  if (!data || typeof data !== 'object') throw new Error('not an object');
  const d = data as Partial<Progress>;
  if (d.version !== 1 || typeof d.lessons !== 'object' || d.lessons === null) throw new Error('bad version');
  const lessons: Record<string, LessonProgress> = {};
  for (const [id, p] of Object.entries(d.lessons)) {
    if (!p || typeof p !== 'object') continue;
    const best = Number((p as LessonProgress).best);
    lessons[id] = {
      completed: Boolean((p as LessonProgress).completed),
      best: Number.isFinite(best) ? Math.max(0, Math.min(100, Math.round(best))) : 0,
      attempts: Math.max(0, Number((p as LessonProgress).attempts) || 0),
      last: String((p as LessonProgress).last ?? ''),
    };
  }
  const days = Array.isArray(d.days) ? d.days.filter((x): x is string => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x)) : [];
  return { version: 1, lessons, days: [...new Set(days)].sort(), updatedAt: String(d.updatedAt ?? new Date().toISOString()) };
}

let state: Progress = load();
const listeners = new Set<() => void>();

function commit(next: Progress) {
  state = { ...next, updatedAt: new Date().toISOString() };
  storage.set(KEY, JSON.stringify(state));
  listeners.forEach((l) => l());
}

export const progressStore = {
  get: () => state,
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  recordQuiz(lessonId: string, score: number, now = new Date()) {
    const prev = state.lessons[lessonId];
    const best = Math.max(prev?.best ?? 0, score);
    const day = localDay(now);
    commit({
      ...state,
      lessons: {
        ...state.lessons,
        [lessonId]: {
          completed: (prev?.completed ?? false) || score >= PASS_MARK,
          best,
          attempts: (prev?.attempts ?? 0) + 1,
          last: now.toISOString(),
        },
      },
      days: state.days.includes(day) ? state.days : [...state.days, day].sort(),
    });
  },
  replace(p: Progress) {
    commit(p);
  },
  reset() {
    commit(empty());
  },
  /** Re-reads storage, e.g. after another tab changed it. */
  reload() {
    state = load();
    listeners.forEach((l) => l());
  },
};

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === 'iqraharf.' + KEY) progressStore.reload();
  });
}

export function useProgress(): Progress {
  return useSyncExternalStore(progressStore.subscribe, progressStore.get, progressStore.get);
}

export function localDay(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Number of consecutive days, ending today or yesterday, with at least one finished quiz. */
export function streak(days: string[], today = new Date()): number {
  const set = new Set(days);
  const d = new Date(today);
  if (!set.has(localDay(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(localDay(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

/**
 * Combines two copies of the learner's progress (e.g. this device and the cloud) without
 * losing anything: a lesson stays completed if either copy completed it, and the best
 * score and attempt count are the highest of the two.
 */
export function mergeProgress(a: Progress, b: Progress): Progress {
  const lessons: Record<string, LessonProgress> = { ...a.lessons };
  for (const [id, y] of Object.entries(b.lessons)) {
    const x = lessons[id];
    lessons[id] = x
      ? {
          completed: x.completed || y.completed,
          best: Math.max(x.best, y.best),
          attempts: Math.max(x.attempts, y.attempts),
          last: x.last > y.last ? x.last : y.last,
        }
      : y;
  }
  return {
    version: 1,
    lessons,
    days: [...new Set([...a.days, ...b.days])].sort(),
    updatedAt: a.updatedAt > b.updatedAt ? a.updatedAt : b.updatedAt,
  };
}

/** True when both copies hold the same learning data (ignoring updatedAt). */
export function sameProgress(a: Progress, b: Progress): boolean {
  const norm = (p: Progress) =>
    JSON.stringify({ l: Object.keys(p.lessons).sort().map((k) => [k, p.lessons[k]]), d: p.days });
  return norm(a) === norm(b);
}
