import { describe, expect, it } from 'vitest';
import { LESSONS } from '../src/content/curriculum';
import { buildQuiz, mulberry32 } from '../src/lib/quiz';
import { answer, buildReview, dueKeys, INTERVALS, itemKey, parseReview, questionFor, type ReviewState } from '../src/lib/review';

const empty = (): ReviewState => ({ version: 1, items: {} });
const day = (s: string) => new Date(`${s}T10:00:00`);

describe('review schedule', () => {
  it('adds a missed item, due the same day', () => {
    const s = answer(empty(), 'letter:ba', false, day('2026-12-01'));
    expect(s.items['letter:ba']).toEqual({ box: 0, due: '2026-12-01', misses: 1 });
    expect(dueKeys(s, day('2026-12-01'))).toEqual(['letter:ba']);
  });

  it('ignores right answers on items it does not track', () => {
    const s = empty();
    expect(answer(s, 'letter:ba', true)).toBe(s);
  });

  it('spaces an item out with each right answer, then lets it go', () => {
    let s = answer(empty(), 'letter:ba', false, day('2026-12-01'));
    let today = '2026-12-01';
    for (let box = 0; box < INTERVALS.length - 1; box++) {
      s = answer(s, 'letter:ba', true, day(today));
      const item = s.items['letter:ba'];
      expect(item.box).toBe(box + 1);
      expect(dueKeys(s, day(today))).toEqual([]);
      today = item.due;
    }
    s = answer(s, 'letter:ba', true, day(today));
    expect(s.items['letter:ba']).toBeUndefined();
  });

  it('does not move an item early when it is answered again before it is due', () => {
    let s = answer(empty(), 'letter:ba', false, day('2026-12-01'));
    s = answer(s, 'letter:ba', true, day('2026-12-01'));
    const before = s;
    s = answer(s, 'letter:ba', true, day('2026-12-01'));
    expect(s).toBe(before);
  });

  it('sends an item back to the start when it is missed again', () => {
    let s = answer(empty(), 'letter:ba', false, day('2026-12-01'));
    s = answer(s, 'letter:ba', true, day('2026-12-01'));
    s = answer(s, 'letter:ba', false, day('2026-12-02'));
    expect(s.items['letter:ba']).toEqual({ box: 0, due: '2026-12-02', misses: 2 });
  });

  it('rejects junk from storage', () => {
    expect(parseReview(null)).toEqual(empty());
    expect(parseReview({ version: 1, items: { 'letter:ba': { box: 99, due: 'x', misses: -3 } } }).items['letter:ba']).toEqual({
      box: INTERVALS.length - 1,
      due: '1970-01-01',
      misses: 1,
    });
  });
});

describe('review questions', () => {
  it('can ask again every question the lessons generate', () => {
    for (const lesson of LESSONS) {
      for (let seed = 1; seed <= 5; seed++) {
        for (const q of buildQuiz(lesson.quiz, mulberry32(seed))) {
          const key = itemKey(q, lesson.id)!;
          const again = questionFor(key, mulberry32(seed), 0);
          expect(again, `${lesson.id} ${key}`).not.toBeNull();
          expect(again!.choices[again!.answer]).toBeDefined();
          expect(itemKey(again!, ''), key).toBe(key);
        }
      }
    }
  });

  it('builds a session from due items only, up to the limit', () => {
    let s = empty();
    for (const id of ['ba', 'ta', 'tha', 'jim']) s = answer(s, `letter:${id}`, false, day('2026-12-01'));
    s = answer(s, 'letter:ba', true, day('2026-12-01'));
    s = answer(s, 'syl:ba:u', false, day('2026-12-01'));
    s = answer(s, 'gone:nothing', false, day('2026-12-01'));
    const qs = buildReview(s, 3, mulberry32(1), day('2026-12-01'));
    expect(qs).toHaveLength(3);
    expect(qs.map((q) => q.item)).not.toContain('letter:ba');
    expect(buildReview(s, 20, mulberry32(1), day('2026-12-01')).map((q) => q.item).sort()).toEqual(['letter:jim', 'letter:ta', 'letter:tha', 'syl:ba:u']);
  });
});
