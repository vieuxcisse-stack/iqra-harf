import { useSyncExternalStore } from 'react';
import { docStore } from './userdata';

/**
 * How far the learner has read into each lesson: the furthest part reached (1-based) out of how
 * many. Stored in `steps.v1` and synced, so "Resume at part 3" follows the learner.
 */
export type LessonSteps = { seen: number; of: number };
export type Steps = { version: 1; lessons: Record<string, LessonSteps> };

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);

export function parseSteps(data: unknown): Steps {
  const out: Steps = { version: 1, lessons: {} };
  if (!isObj(data) || data.version !== 1 || !isObj(data.lessons)) return out;
  for (const [id, v] of Object.entries(data.lessons)) {
    if (!isObj(v) || id.length > 40) continue;
    const of = Math.max(1, Math.min(50, Math.floor(Number(v.of) || 1)));
    const seen = Math.max(0, Math.min(of, Math.floor(Number(v.seen) || 0)));
    if (seen > 0) out.lessons[id] = { seen, of };
  }
  return out;
}

/** Two copies: the furthest point either one reached. */
export function mergeSteps(a: Steps, b: Steps): Steps {
  const lessons = { ...a.lessons };
  for (const [id, y] of Object.entries(b.lessons)) {
    const x = lessons[id];
    lessons[id] = !x || y.seen > x.seen ? y : x;
  }
  return { version: 1, lessons };
}

export const stepsStore = (() => {
  const s = docStore('steps.v1', parseSteps);
  return {
    ...s,
    /** Records that part `n` (1-based) of `of` was reached. Never moves backwards. */
    reach(id: string, n: number, of: number) {
      const prev = s.get().lessons[id];
      if (prev && prev.seen >= n && prev.of === of) return;
      s.replace({ version: 1, lessons: { ...s.get().lessons, [id]: { seen: Math.max(n, prev?.of === of ? prev.seen : 0), of } } });
    },
  };
})();

export const useSteps = () => useSyncExternalStore(stepsStore.subscribe, stepsStore.get, stepsStore.get);
