import { describe, expect, it } from 'vitest';
import {
  answerDeck,
  buildQueue,
  buildSession,
  DECK_INTERVALS,
  deckStages,
  eligibleKeys,
  mergeDeck,
  NEW_PER_DAY,
  parseDeck,
  questionForEntry,
  tajwidQuestion,
  toggleCard,
  type Deck,
} from '../src/lib/deck';
import { computeStreak, dayDiff, studyDays, weekStrip } from '../src/lib/streak';
import { mergeSteps, parseSteps } from '../src/lib/steps';
import { mulberry32 } from '../src/lib/quiz';
import { LESSONS } from '../src/content/curriculum';
import { RULE_CARDS } from '../src/content/tajwidRules';
import { KINDS } from '../src/lib/domains';
import { practiceEn, practiceFr } from '../src/i18n/practice';
import type { Progress } from '../src/lib/progress';
import type { ReviewState } from '../src/lib/review';
import { readFileSync } from 'node:fs';

const day = (s: string) => new Date(`${s}T10:00:00`);
const emptyDeck = (): Deck => ({ version: 1, items: {}, log: {} });
const emptyReview = (): ReviewState => ({ version: 1, items: {} });
const progressWith = (ids: string[]): Progress => ({
  version: 1,
  lessons: Object.fromEntries(ids.map((id) => [id, { completed: true, best: 90, attempts: 1, last: '' }])),
  days: [],
  updatedAt: '',
});

describe('gentle streak', () => {
  it('counts study days and lets one rest day pass', () => {
    const s = computeStreak(['2026-12-01', '2026-12-02', '2026-12-04', '2026-12-05'], day('2026-12-05'));
    expect(s.current).toBe(4);
    expect(s.studiedToday).toBe(true);
  });
  it('starts over after two days in a row without study', () => {
    const s = computeStreak(['2026-12-01', '2026-12-02', '2026-12-05'], day('2026-12-05'));
    expect(s.current).toBe(1);
    expect(s.best).toBe(2);
    expect(s.welcomeBack).toBe(true);
  });
  it('keeps today open: a streak that ended yesterday or the day before is still alive', () => {
    expect(computeStreak(['2026-12-03', '2026-12-04'], day('2026-12-05')).current).toBe(2);
    const rest = computeStreak(['2026-12-02', '2026-12-03'], day('2026-12-05'));
    expect(rest.current).toBe(2);
    expect(rest.restYesterday).toBe(true);
    expect(computeStreak(['2026-12-01', '2026-12-02'], day('2026-12-05')).current).toBe(0);
  });
  it('is zero with no study at all', () => {
    expect(computeStreak([], day('2026-12-05'))).toMatchObject({ current: 0, best: 0, studiedToday: false });
  });
  it('counts days across a month end and a clock change', () => {
    expect(dayDiff('2026-03-28', '2026-03-30')).toBe(2);
    expect(dayDiff('2026-10-24', '2026-10-26')).toBe(2);
    expect(computeStreak(['2026-02-27', '2026-02-28', '2026-03-02'], day('2026-03-02')).current).toBe(3);
  });
  it('joins exercise, reading and review days', () => {
    expect(studyDays(['2026-12-01'], { '2026-12-02': 3, '2026-12-09': 0 }, { '2026-12-03': 1 })).toEqual(['2026-12-01', '2026-12-02', '2026-12-03']);
  });
  it('shows the last seven days, with rest days inside the streak', () => {
    const w = weekStrip(['2026-11-30', '2026-12-02', '2026-12-03'], day('2026-12-05'));
    expect(w.map((d) => d.day)).toEqual(['2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05']);
    expect(w.map((d) => d.state)).toEqual(['off', 'done', 'rest', 'done', 'done', 'rest', 'today']);
  });
});

describe('review deck', () => {
  it('moves a right answer along the intervals and never drops it', () => {
    let d = emptyDeck();
    let today = '2026-12-01';
    for (let i = 0; i < DECK_INTERVALS.length + 2; i++) {
      d = answerDeck(d, 't:ikhfa', true, day(today));
      const item = d.items['t:ikhfa'];
      expect(item.stage).toBe(Math.min(i + 1, DECK_INTERVALS.length));
      expect(dayDiff(today, item.due)).toBe(DECK_INTERVALS[item.stage - 1]);
      today = item.due;
    }
  });
  it('sends a miss back to the start, due tomorrow', () => {
    let d = answerDeck(emptyDeck(), 'letter:ba', true, day('2026-12-01'));
    d = answerDeck(d, 'letter:ba', true, day('2026-12-02'));
    d = answerDeck(d, 'letter:ba', false, day('2026-12-05'));
    expect(d.items['letter:ba']).toMatchObject({ stage: 0, due: '2026-12-06', lapses: 1, first: '2026-12-01' });
  });
  it('does not rush an item answered again before it is due, but counts the answer', () => {
    const a = answerDeck(emptyDeck(), 'letter:ba', true, day('2026-12-01'));
    const b = answerDeck(a, 'letter:ba', true, day('2026-12-01'));
    expect(b.items).toEqual(a.items);
    expect(b.log['2026-12-01']).toBe(2);
  });
  it('logs answers that are not deck items, for the streak', () => {
    expect(answerDeck(emptyDeck(), null, false, day('2026-12-01')).log).toEqual({ '2026-12-01': 1 });
  });
  it('brings in finished lessons a few at a time, in course order', () => {
    const p = progressWith(LESSONS.slice(0, 4).map((l) => l.id));
    const keys = eligibleKeys(p);
    expect(keys.length).toBeGreaterThan(NEW_PER_DAY);
    expect(keys.every((k) => k.startsWith('letter:') || k.startsWith('l:'))).toBe(true);
    const q = buildQueue(emptyReview(), emptyDeck(), p, day('2026-12-01'));
    expect(q.fresh).toBe(NEW_PER_DAY);
    expect(q.entries.map((e) => e.key)).toEqual(keys.slice(0, NEW_PER_DAY));
  });
  it('counts new items introduced today against the daily allowance', () => {
    const p = progressWith(LESSONS.slice(0, 4).map((l) => l.id));
    let d = emptyDeck();
    for (const k of eligibleKeys(p).slice(0, 2)) d = answerDeck(d, k, true, day('2026-12-01'));
    expect(buildQueue(emptyReview(), d, p, day('2026-12-01')).fresh).toBe(NEW_PER_DAY - 2);
    expect(buildQueue(emptyReview(), d, p, day('2026-12-02')).fresh).toBe(NEW_PER_DAY);
  });
  it('puts missed answers first, then due items, without repeats', () => {
    const review: ReviewState = { version: 1, items: { 'letter:ba': { box: 0, due: '2026-12-01', misses: 1 }, 'bogus:x': { box: 0, due: '2026-12-01', misses: 1 } } };
    let d = toggleCard(emptyDeck(), 't:ikhfa', true, day('2026-11-30'));
    d = answerDeck(d, 'letter:ba', true, day('2026-11-29'));
    const q = buildQueue(review, d, progressWith([]), day('2026-12-01'));
    expect(q.entries.map((e) => [e.key, e.source])).toEqual([
      ['letter:ba', 'missed'],
      ['t:ikhfa', 'due'],
    ]);
  });
  it('leaves out cards the learner took out', () => {
    let d = toggleCard(emptyDeck(), 't:ikhfa', true, day('2026-12-01'));
    d = toggleCard(d, 't:ikhfa', false, day('2026-12-01'));
    expect(buildQueue(emptyReview(), d, progressWith([]), day('2026-12-01')).entries).toEqual([]);
    expect(deckStages(d)).toEqual({ learning: 0, settling: 0, steady: 0 });
  });
  it('can ask a question for every lesson, letter and tajwīd card', () => {
    const rng = mulberry32(7);
    const p = progressWith(LESSONS.map((l) => l.id));
    for (const k of eligibleKeys(p)) {
      const q = questionForEntry(k, rng, 0);
      expect(q, k).not.toBeNull();
      expect(q!.choices[q!.answer]).toBeTruthy();
      expect(q!.item, k).toBeTruthy();
    }
    for (const c of RULE_CARDS) {
      const q = tajwidQuestion(c.slug, rng, 0)!;
      expect(q.choices).toHaveLength(4);
      expect(q.choices[q.answer]).toEqual(c.title);
      expect(new Set(q.choices.map((x) => JSON.stringify(x))).size).toBe(4);
      expect(q.ar).toBe(c.cue.ar);
      expect(q.item).toBeUndefined();
    }
  });
  it('builds a sitting of at most 15 questions, each tied to its deck key', () => {
    const p = progressWith(LESSONS.map((l) => l.id));
    let d = emptyDeck();
    for (const c of RULE_CARDS) d = toggleCard(d, `t:${c.slug}`, true, day('2026-12-01'));
    const s = buildSession(buildQueue(emptyReview(), d, p, day('2026-12-01')), mulberry32(1));
    expect(s.questions).toHaveLength(15);
    expect(new Set(s.questions.map((q) => q.id)).size).toBe(15);
    for (const q of s.questions) expect(s.deckKeys.has(q.id)).toBe(true);
  });
  it('merges two devices: newest change per item, highest count per day', () => {
    const a = answerDeck(emptyDeck(), 't:ikhfa', true, new Date('2026-12-01T10:00:00'));
    const b = answerDeck(emptyDeck(), 't:ikhfa', false, new Date('2026-12-01T11:00:00'));
    expect(mergeDeck(a, b).items['t:ikhfa'].stage).toBe(0);
    expect(mergeDeck(b, a).items['t:ikhfa'].stage).toBe(0);
    expect(mergeDeck(a, answerDeck(a, null, true, day('2026-12-01'))).log['2026-12-01']).toBe(2);
  });
  it('parses bad data safely', () => {
    expect(parseDeck(null)).toEqual(emptyDeck());
    expect(parseDeck({ version: 1, items: { 'x:y': { stage: 1 }, 't:ikhfa': { stage: 99, due: 'bad', at: -1 } }, log: { nope: 3 } })).toEqual({
      version: 1,
      items: { 't:ikhfa': { stage: DECK_INTERVALS.length, due: '1970-01-01', first: '1970-01-01', at: 0, lapses: 0 } },
      log: {},
    });
  });
});

describe('lesson parts', () => {
  it('keeps the furthest part reached', () => {
    const a = parseSteps({ version: 1, lessons: { x: { seen: 2, of: 5 } } });
    const b = parseSteps({ version: 1, lessons: { x: { seen: 4, of: 5 }, y: { seen: 0, of: 3 } } });
    expect(mergeSteps(a, b)).toEqual({ version: 1, lessons: { x: { seen: 4, of: 5 } } });
    expect(parseSteps({ version: 1, lessons: { x: { seen: 9, of: 3 } } }).lessons.x).toEqual({ seen: 3, of: 3 });
  });
});

describe('sync and copy', () => {
  it('allows every synced kind in the database', () => {
    const sql = readFileSync('supabase/migrations/002_review_deck_and_steps.sql', 'utf8');
    for (const k of KINDS) expect(sql).toContain(`'${k}'`);
    expect(sql).toMatch(/enable row level security/);
  });
  it('has every string in both languages, with no em-dashes', () => {
    expect(Object.keys(practiceEn).sort()).toEqual(Object.keys(practiceFr).sort());
    for (const s of [...Object.values(practiceFr), ...Object.values(practiceEn)]) expect(s).not.toMatch(/—/);
  });
});
