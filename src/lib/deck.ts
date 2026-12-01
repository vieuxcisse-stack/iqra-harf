import { useMemo, useSyncExternalStore } from 'react';
import { LESSONS, findLesson } from '../content/curriculum';
import { ALL_LETTERS } from '../content/letters';
import { RULE_CARDS } from '../content/tajwidRules';
import { STRINGS } from '../i18n/strings';
import { format } from '../i18n';
import type { L10n, Question } from '../types';
import { localDay, useProgress, type Progress } from './progress';
import { buildQuiz, shuffle, shuffleChoices, type Rng } from './quiz';
import { dueKeys, questionFor, useReview, type ReviewState } from './review';
import { storage } from './storage';

/**
 * The daily review deck: what the learner has already learned comes back on a widening
 * schedule, so it stays fresh. It sits beside `review.v1` (missed answers, unchanged) and feeds
 * the same /revision session.
 *
 * Deck keys:
 * - `letter:<letterId>`: a letter from a finished letters lesson;
 * - `l:<lessonId>`: one question drawn from a finished lesson's exercise;
 * - `t:<slug>`: a tajwīd rule card the learner added from /tajwid.
 *
 * Letters and lessons join on their own once their lesson is finished, a few new ones a day.
 * Tajwīd cards join when the learner asks for them. Stored in `deck.v1` and synced.
 */
export type DeckItem = {
  /** 0 = new or slipped. Each right answer moves it one step along DECK_INTERVALS. */
  stage: number;
  /** Local day (YYYY-MM-DD) from which it is due. */
  due: string;
  /** Local day it first came up. */
  first: string;
  /** When it last changed (ms), so the newest copy wins when two devices merge. */
  at: number;
  lapses: number;
  /** Taken out of the deck by the learner (tajwīd cards only). Kept so the removal syncs. */
  off?: boolean;
};

export type Deck = {
  version: 1;
  items: Record<string, DeckItem>;
  /** Review answers given each day (local days), for the streak and today's bar. */
  log: Record<string, number>;
};

/** Days until the next review after a right answer, by stage reached. */
export const DECK_INTERVALS = [1, 3, 7, 16, 35, 90];
/** New letters and lessons brought in per day (cards the learner adds by hand do not count). */
export const NEW_PER_DAY = 6;
/** Questions in one sitting. "Another round" picks up the rest. */
export const SESSION_MAX = 15;
const KEY = 'deck.v1';
const LOG_DAYS = 400;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const num = (x: unknown, d = 0) => (typeof x === 'number' && Number.isFinite(x) ? x : d);
const empty = (): Deck => ({ version: 1, items: {}, log: {} });

export function parseDeck(data: unknown): Deck {
  const out = empty();
  if (!isObj(data) || data.version !== 1) return out;
  if (isObj(data.items))
    for (const [k, v] of Object.entries(data.items)) {
      if (!isObj(v) || k.length > 60 || !/^(letter|l|t):/.test(k)) continue;
      out.items[k] = {
        stage: Math.max(0, Math.min(DECK_INTERVALS.length, Math.floor(num(v.stage)))),
        due: DAY_RE.test(String(v.due)) ? String(v.due) : '1970-01-01',
        first: DAY_RE.test(String(v.first)) ? String(v.first) : '1970-01-01',
        at: Math.max(0, num(v.at)),
        lapses: Math.max(0, Math.floor(num(v.lapses))),
        ...(v.off === true ? { off: true } : {}),
      };
    }
  if (isObj(data.log))
    for (const [d, n] of Object.entries(data.log)) if (DAY_RE.test(d) && num(n) > 0) out.log[d] = Math.min(100000, Math.round(num(n)));
  return out;
}

export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number);
  return localDay(new Date(y, m - 1, d + n));
}

const trim = (log: Record<string, number>) => Object.fromEntries(Object.keys(log).sort().slice(-LOG_DAYS).map((d) => [d, log[d]]));

/**
 * The next deck after one review answer. `key` null (an item that is not in the deck, such as a
 * missed answer) only counts the answer for the day. Pure, so it can be tested.
 */
export function answerDeck(deck: Deck, key: string | null, right: boolean, now = new Date()): Deck {
  const today = localDay(now);
  const log = trim({ ...deck.log, [today]: (deck.log[today] ?? 0) + 1 });
  if (!key) return { ...deck, log };
  const prev = deck.items[key];
  const at = now.getTime();
  let item: DeckItem;
  if (!right) {
    // Back to the start, and again tomorrow. A missed letter also goes to review.v1 for today.
    item = { stage: 0, due: addDays(today, 1), first: prev?.first ?? today, at, lapses: (prev?.lapses ?? 0) + (prev ? 1 : 0) };
  } else if (prev && prev.due > today && !prev.off) {
    // Seen again before it was due (for example as a missed answer): do not rush it along.
    return { ...deck, log };
  } else {
    const stage = Math.min(DECK_INTERVALS.length, (prev && !prev.off ? prev.stage : 0) + 1);
    item = { stage, due: addDays(today, DECK_INTERVALS[stage - 1]), first: prev?.first ?? today, at, lapses: prev?.lapses ?? 0 };
  }
  return { version: 1, items: { ...deck.items, [key]: item }, log };
}

/** Adds a tajwīd card (or takes it out). */
export function toggleCard(deck: Deck, key: string, on: boolean, now = new Date()): Deck {
  const prev = deck.items[key];
  const at = now.getTime();
  const today = localDay(now);
  const item: DeckItem = on
    ? { stage: 0, due: today, first: today, at, lapses: prev?.lapses ?? 0 }
    : { ...(prev ?? { stage: 0, due: today, first: today, lapses: 0 }), at, off: true };
  return { ...deck, items: { ...deck.items, [key]: item } };
}

/** Two copies: per item the most recent change wins; the daily log keeps the higher count. */
export function mergeDeck(a: Deck, b: Deck): Deck {
  const items = { ...a.items };
  for (const [k, y] of Object.entries(b.items)) {
    const x = items[k];
    if (!x || y.at > x.at) items[k] = y;
  }
  const log = { ...a.log };
  for (const [d, n] of Object.entries(b.log)) log[d] = Math.max(log[d] ?? 0, n);
  return { version: 1, items, log: trim(log) };
}

/* ------------------------------------------------------------------ what can join */

const LETTER_IDS = new Set(ALL_LETTERS.map((l) => l.id));
const ruleIndex = new Map(RULE_CARDS.map((c, i) => [c.slug, i]));

/** Deck keys a finished lesson brings in, in course order. */
export function lessonKeys(lessonId: string): string[] {
  const lesson = findLesson(lessonId)?.lesson;
  if (!lesson) return [];
  if (lesson.quiz.kind === 'letters') return lesson.quiz.letters.map((id) => `letter:${id}`);
  return [`l:${lessonId}`];
}

/** Everything the finished lessons make eligible, in course order, without repeats. */
export function eligibleKeys(progress: Progress): string[] {
  const out = new Set<string>();
  for (const l of LESSONS) if (progress.lessons[l.id]?.completed) lessonKeys(l.id).forEach((k) => out.add(k));
  return [...out];
}

export type Source = 'missed' | 'due' | 'new';
export type QueueEntry = { key: string; source: Source; deck: boolean };
export type Queue = {
  entries: QueueEntry[];
  missed: number;
  due: number;
  fresh: number;
  /** Review answers already given today. */
  doneToday: number;
};

/** Keys `review.v1` can actually ask again (anything else would sit in the count forever). */
const askable = (key: string) => /^(letter|syl|q):/.test(key);

/** Today's review: missed answers first, then deck items that are due, then a few new ones. */
export function buildQueue(review: ReviewState, deck: Deck, progress: Progress, now = new Date()): Queue {
  const today = localDay(now);
  const seen = new Set<string>();
  const entries: QueueEntry[] = [];
  for (const key of dueKeys(review, now)) {
    if (!askable(key)) continue;
    seen.add(key);
    entries.push({ key, source: 'missed', deck: Boolean(deck.items[key] && !deck.items[key].off) });
  }
  const missed = entries.length;
  const due = Object.entries(deck.items)
    .filter(([k, v]) => !v.off && v.due <= today && !seen.has(k) && validKey(k))
    .sort(([, a], [, b]) => a.stage - b.stage || a.due.localeCompare(b.due) || b.lapses - a.lapses);
  for (const [key] of due) {
    seen.add(key);
    entries.push({ key, source: 'due', deck: true });
  }
  const introduced = Object.entries(deck.items).filter(([k, v]) => v.first === today && !k.startsWith('t:')).length;
  let room = Math.max(0, NEW_PER_DAY - introduced);
  let fresh = 0;
  for (const key of eligibleKeys(progress)) {
    if (room <= 0) break;
    if (deck.items[key] || seen.has(key)) continue;
    entries.push({ key, source: 'new', deck: true });
    room--;
    fresh++;
  }
  return { entries, missed, due: due.length, fresh, doneToday: deck.log[today] ?? 0 };
}

/** False for keys that no longer match the course (a renamed lesson or card). */
export function validKey(key: string): boolean {
  const [kind, id] = key.split(':');
  if (kind === 't') return ruleIndex.has(id);
  if (kind === 'l') return Boolean(findLesson(id));
  if (kind === 'letter') return LETTER_IDS.has(id);
  return false;
}

export type Stages = { learning: number; settling: number; steady: number };
/** How settled the deck is: stages 0 to 1, 2 to 3, and 4 or more. */
export function deckStages(deck: Deck): Stages {
  const s: Stages = { learning: 0, settling: 0, steady: 0 };
  for (const v of Object.values(deck.items)) {
    if (v.off) continue;
    if (v.stage <= 1) s.learning++;
    else if (v.stage <= 3) s.settling++;
    else s.steady++;
  }
  return s;
}

/** The kind of thing a key stands for, for the chips on /revision. */
export const keyKind = (key: string): 'letters' | 'lessons' | 'tajwid' =>
  key.startsWith('t:') ? 'tajwid' : key.startsWith('letter:') || key.startsWith('syl:') ? 'letters' : 'lessons';

/* ------------------------------------------------------------------ questions */

/** A string in both languages, each filled with its own language's value. */
const both = (key: keyof typeof STRINGS.fr, vars: L10n): L10n => ({
  fr: format(STRINGS.fr[key], { cue: vars.fr }, 'fr'),
  en: format(STRINGS.en[key], { cue: vars.en }, 'en'),
});

/** "Which rule is this?" from a tajwīd card's cue: the mark to spot, and four rule names. */
export function tajwidQuestion(slug: string, rng: Rng, n: number): Question | null {
  const card = RULE_CARDS.find((c) => c.slug === slug);
  if (!card) return null;
  const sameTier = RULE_CARDS.filter((c) => c.slug !== slug && c.tier === card.tier);
  const others = RULE_CARDS.filter((c) => c.slug !== slug && c.tier !== card.tier);
  const wrong = [...shuffle(sameTier, rng), ...shuffle(others, rng)].slice(0, 3);
  return shuffleChoices(
    {
      id: `d${n}-t-${slug}`,
      prompt: both('deck.prompt.rule', card.cue.text),
      ar: card.cue.ar,
      choices: [card.title, ...wrong.map((c) => c.title)],
      answer: 0,
      explain: card.rule,
    },
    rng,
  );
}

/** One question from a finished lesson's exercise, carrying a review key for a miss. */
export function lessonQuestion(lessonId: string, rng: Rng, n: number): Question | null {
  const lesson = findLesson(lessonId)?.lesson;
  if (!lesson) return null;
  const all = buildQuiz(lesson.quiz, rng);
  const q = all[Math.floor(rng() * all.length)];
  if (!q) return null;
  return shuffleChoices({ ...q, id: `d${n}-${lessonId}-${q.id}`, item: q.item ?? `q:${lessonId}:${q.id}` }, rng);
}

export function questionForEntry(key: string, rng: Rng, n: number): Question | null {
  if (key.startsWith('t:')) return tajwidQuestion(key.slice(2), rng, n);
  if (key.startsWith('l:')) return lessonQuestion(key.slice(2), rng, n);
  const q = questionFor(key, rng, n);
  return q ? { ...q, id: `d${n}-${q.id}` } : null;
}

/** The questions of one sitting, each with the deck key its answer moves (if any). */
export function buildSession(queue: Queue, rng: Rng = Math.random, max = SESSION_MAX): { questions: Question[]; deckKeys: Map<string, string | null> } {
  const questions: Question[] = [];
  const deckKeys = new Map<string, string | null>();
  for (const e of queue.entries) {
    if (questions.length >= max) break;
    const q = questionForEntry(e.key, rng, questions.length);
    if (!q) continue;
    questions.push(q);
    deckKeys.set(q.id, e.deck ? e.key : null);
  }
  return { questions, deckKeys };
}

/* ------------------------------------------------------------------ store */

function load(): Deck {
  try {
    return parseDeck(JSON.parse(storage.get(KEY) ?? 'null'));
  } catch {
    return empty();
  }
}

let state = load();
const listeners = new Set<() => void>();
const commit = (next: Deck) => {
  if (next === state) return;
  state = next;
  storage.set(KEY, JSON.stringify(state));
  listeners.forEach((l) => l());
};

export const deckStore = {
  key: KEY,
  get: () => state,
  subscribe(l: () => void) {
    listeners.add(l);
    return () => void listeners.delete(l);
  },
  answer(key: string | null, right: boolean, now?: Date) {
    commit(answerDeck(state, key, right, now));
  },
  toggleCard(slug: string, on: boolean, now?: Date) {
    commit(toggleCard(state, `t:${slug}`, on, now));
  },
  /** Adds every card of a level that is not in the deck yet. */
  addCards(slugs: string[], now?: Date) {
    let next = state;
    for (const s of slugs) if (!next.items[`t:${s}`] || next.items[`t:${s}`].off) next = toggleCard(next, `t:${s}`, true, now);
    commit(next);
  },
  has: (slug: string) => Boolean(state.items[`t:${slug}`] && !state.items[`t:${slug}`].off),
  replace(next: Deck) {
    commit(parseDeck(next));
  },
  reset() {
    commit(empty());
  },
  reload() {
    state = load();
    listeners.forEach((l) => l());
  },
};

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === 'iqraharf.' + KEY) deckStore.reload();
  });
}

export function useDeck(): Deck {
  return useSyncExternalStore(deckStore.subscribe, deckStore.get, deckStore.get);
}

/** Today's queue, live: it shrinks as answers are given. */
export function useQueue(): Queue {
  const review = useReview();
  const deck = useDeck();
  const progress = useProgress();
  const day = localDay(new Date());
  return useMemo(() => buildQueue(review, deck, progress), [review, deck, progress, day]);
}
