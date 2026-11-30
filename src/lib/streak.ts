import { useMemo } from 'react';
import { localDay, useProgress } from './progress';
import { useGoals } from './userdata';
import { useDeck } from './deck';

/**
 * A gentle streak. A study day is any day with a finished exercise (`progress.v1`), a verse read
 * or heard (`goals.v1`) or a review answer (`deck.v1`). One day off between two study days is a
 * rest day and keeps the streak going; it only starts again after two days in a row without study.
 * Today never counts against the learner: it stays open until midnight.
 *
 * Nothing new is stored: the streak is worked out from data that is already kept and synced.
 */

/** Whole days from a to b (YYYY-MM-DD), ignoring time zones and daylight saving. */
export function dayDiff(a: string, b: string): number {
  const t = (s: string) => {
    const [y, m, d] = s.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((t(b) - t(a)) / 86_400_000);
}

/** The longest gap between two study days that keeps a streak alive (one rest day). */
export const MAX_GAP = 2;

export type Streak = {
  /** Study days in the current streak. 0 when it has lapsed. */
  current: number;
  /** The longest streak on record. */
  best: number;
  studiedToday: boolean;
  /** Studied today after a break that had ended an earlier streak. */
  welcomeBack: boolean;
  /** The current streak has a rest day yesterday: studying today keeps it going. */
  restYesterday: boolean;
};

export function computeStreak(days: Iterable<string>, now = new Date()): Streak {
  const sorted = [...new Set(days)].filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort();
  const today = localDay(now);
  const past = sorted.filter((d) => d <= today);
  let best = 0;
  let run = 0;
  for (let i = 0; i < past.length; i++) {
    run = i > 0 && dayDiff(past[i - 1], past[i]) <= MAX_GAP ? run + 1 : 1;
    best = Math.max(best, run);
  }
  const last = past[past.length - 1];
  const alive = last !== undefined && dayDiff(last, today) <= MAX_GAP;
  const current = alive ? run : 0;
  const studiedToday = last === today;
  const welcomeBack = studiedToday && current === 1 && past.length > 1;
  const restYesterday = alive && !studiedToday && dayDiff(last, today) === 2;
  return { current, best, studiedToday, welcomeBack, restYesterday };
}

export type WeekDay = { day: string; state: 'done' | 'rest' | 'today' | 'off' };

/**
 * The last seven days, ending today: studied, a rest day inside a streak (one missed day between
 * two study days, or just before a still open today), today, or a plain day.
 */
export function weekStrip(days: Iterable<string>, now = new Date()): WeekDay[] {
  const set = new Set(days);
  const today = localDay(now);
  const at = (i: number) => localDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6 + i));
  const out: WeekDay[] = [];
  for (let i = 0; i < 7; i++) {
    const day = at(i);
    let state: WeekDay['state'];
    if (set.has(day)) state = 'done';
    else if (day === today) state = 'today';
    else {
      const after = at(i + 1);
      state = set.has(at(i - 1)) && (set.has(after) || after === today) ? 'rest' : 'off';
    }
    out.push({ day, state });
  }
  return out;
}

/** Every study day this device knows of, from progress, reading and review. */
export function studyDays(progressDays: string[], goalsLog: Record<string, number>, deckLog: Record<string, number>): string[] {
  const set = new Set(progressDays);
  for (const [d, n] of Object.entries(goalsLog)) if (n > 0) set.add(d);
  for (const [d, n] of Object.entries(deckLog)) if (n > 0) set.add(d);
  return [...set].sort();
}

export function useStudyDays(): string[] {
  const p = useProgress();
  const g = useGoals();
  const d = useDeck();
  return useMemo(() => studyDays(p.days, g.log, d.log), [p.days, g.log, d.log]);
}

export function useStreak(): Streak & { days: string[]; week: WeekDay[] } {
  const days = useStudyDays();
  const today = localDay(new Date());
  return useMemo(() => ({ ...computeStreak(days), days, week: weekStrip(days) }), [days, today]);
}
