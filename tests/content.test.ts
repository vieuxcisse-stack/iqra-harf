import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LESSONS, UNITS } from '../src/content/curriculum';
import { ALL_LETTERS, LETTERS } from '../src/content/letters';
import type { Block, Example, L10n, Question, QuizSpec } from '../src/types';

const verse = (ref: string): string => {
  const [s, a] = ref.split(':').map(Number);
  const surah: string[] = JSON.parse(readFileSync(join(__dirname, '..', 'public', 'data', 'quran', `${s}.json`), 'utf8'));
  const v = surah[a - 1];
  if (!v) throw new Error(`No verse ${ref}`);
  return v;
};

const examples = (b: Block): Example[] => (b.kind === 'examples' ? b.items : []);

describe('Qur’an text', () => {
  it('has 114 surahs and 6236 verses', () => {
    const index = JSON.parse(readFileSync(join(__dirname, '..', 'public', 'data', 'quran', 'index.json'), 'utf8'));
    expect(index).toHaveLength(114);
    expect(index.reduce((n: number, s: { ayahs: number }) => n + s.ayahs, 0)).toBe(6236);
  });
});

describe('curriculum', () => {
  const all = LESSONS.flatMap((l) => l.blocks.flatMap(examples).map((e) => ({ lesson: l.id, e })));

  it.each(all.filter((x) => x.e.ref).map((x) => [x.lesson, x.e.ref!, x.e.ar] as const))(
    '%s: example %s is quoted verbatim from the muṣḥaf (%s)',
    (_lesson, ref, ar) => {
      expect(verse(ref)).toContain(ar);
    },
  );

  it('has unique lesson ids', () => {
    const ids = LESSONS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('has 28 letters plus the hamza', () => {
    expect(LETTERS).toHaveLength(28);
    expect(ALL_LETTERS).toHaveLength(29);
    expect(LETTERS.filter((l) => l.sun)).toHaveLength(14);
    expect(LETTERS.filter((l) => l.heavy).map((l) => l.char).sort().join('')).toBe(['خ', 'ص', 'ض', 'ط', 'ظ', 'غ', 'ق'].sort().join(''));
    expect(LETTERS.filter((l) => l.qalqala).map((l) => l.char).sort().join('')).toBe(['ق', 'ط', 'ب', 'ج', 'د'].sort().join(''));
    expect(LETTERS.filter((l) => l.nonJoining).map((l) => l.char).sort().join('')).toBe(['ا', 'د', 'ذ', 'ر', 'ز', 'و'].sort().join(''));
  });

  const isL10n = (x: unknown): x is L10n => typeof x === 'object' && x !== null && 'fr' in x && 'en' in x;
  const strings: { where: string; v: L10n }[] = [];
  const pushQ = (where: string, q: Question) => {
    strings.push({ where, v: q.prompt });
    q.choices.forEach((c) => isL10n(c) && strings.push({ where, v: c }));
    if (q.explain) strings.push({ where, v: q.explain });
  };
  const walkQuiz = (where: string, q: QuizSpec) => {
    if (q.kind === 'manual') q.questions.forEach((x) => pushQ(where, x));
    if (q.kind === 'mixed') q.parts.forEach((p) => walkQuiz(where, p));
  };
  for (const u of UNITS) {
    strings.push({ where: u.id, v: u.title }, { where: u.id, v: u.summary });
    for (const l of u.lessons) {
      strings.push({ where: l.id, v: l.title }, { where: l.id, v: l.summary });
      for (const b of l.blocks) {
        if ('title' in b && b.title) strings.push({ where: l.id, v: b.title });
        if (b.kind === 'text' || b.kind === 'tip') strings.push({ where: l.id, v: b.body });
        if (b.kind === 'examples') b.items.forEach((e) => e.note && strings.push({ where: l.id, v: e.note }));
      }
      walkQuiz(l.id, l.quiz);
    }
  }

  it('is written in both French and English everywhere', () => {
    const missing = strings.filter((s) => !s.v.fr.trim() || !s.v.en.trim());
    expect(missing).toEqual([]);
  });

  it('has valid manual questions', () => {
    for (const l of LESSONS) {
      if (l.quiz.kind !== 'manual') continue;
      expect(l.quiz.questions.length).toBeGreaterThanOrEqual(2);
      for (const q of l.quiz.questions) {
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThan(q.choices.length);
        expect(q.choices.length).toBeGreaterThanOrEqual(2);
        const keys = q.choices.map((c) => JSON.stringify(c));
        expect(new Set(keys).size, `${l.id}/${q.id} has duplicate choices`).toBe(keys.length);
      }
    }
  });
});

describe('word timings', () => {
  const root = join(__dirname, '..');
  const manifest = JSON.parse(readFileSync(join(root, 'public', 'audio', 'manifest.json'), 'utf8'));
  const timings = JSON.parse(readFileSync(join(root, 'scripts', 'data', 'hudhaify-word-timings.json'), 'utf8'));
  const words = Object.entries(manifest.clips as Record<string, { from?: string; start: number | null; end: number | null; timing?: string }>).filter(
    ([id]) => id.startsWith('word.'),
  );

  it('belong to the verse audio they were measured on', () => {
    expect(manifest.sources.kfgqpc.ayahUrlTemplate).toContain('Hudhaify_64kbps');
  });

  it('have one entry per word of each verse, in order', () => {
    for (const [ref, ws] of Object.entries(timings.verses as Record<string, [number, number, number][]>)) {
      expect(ws.length, ref).toBe(verse(ref).split(' ').length);
      ws.forEach(([s, e], i) => {
        expect(e, `${ref} word ${i}`).toBeGreaterThan(s);
        if (i) expect(s, `${ref} word ${i}`).toBeGreaterThanOrEqual(ws[i - 1][0]);
      });
    }
  });

  it('give every example word a start and end inside its verse', () => {
    expect(words.length).toBeGreaterThan(0);
    for (const [id, c] of words) {
      expect(typeof c.start, id).toBe('number');
      expect(c.end!, id).toBeGreaterThan(c.start!);
      expect(c.end! - c.start!, id).toBeLessThan(12);
      expect(c.timing, id).toMatch(/^(aligned|aligned-check|manual)$/);
    }
  });
});
