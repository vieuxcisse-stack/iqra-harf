import { beforeEach, describe, expect, it } from 'vitest';
import { LESSONS } from '../src/content/curriculum';
import { buildQuiz, mulberry32 } from '../src/lib/quiz';
import { parseProgress, progressStore, streak } from '../src/lib/progress';
import { resolveClip, type AudioManifest } from '../src/lib/audio';
import { syllable } from '../src/content/syllables';

describe('quiz builder', () => {
  it.each(LESSONS.map((l) => [l.id, l.quiz] as const))('%s builds valid questions', (_id, spec) => {
    for (let seed = 1; seed <= 20; seed++) {
      const qs = buildQuiz(spec, mulberry32(seed));
      expect(qs.length).toBeGreaterThan(0);
      for (const q of qs) {
        expect(q.choices.length).toBeGreaterThanOrEqual(2);
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThan(q.choices.length);
        const keys = q.choices.map((c) => JSON.stringify(c));
        expect(new Set(keys).size).toBe(keys.length);
      }
    }
  });

  it('builds the same quiz for the same seed', () => {
    const spec = LESSONS[0].quiz;
    expect(buildQuiz(spec, mulberry32(7))).toEqual(buildQuiz(spec, mulberry32(7)));
  });
});

describe('syllables', () => {
  it('writes drill syllables with the right marks', () => {
    expect(syllable('ba', 'a')).toMatchObject({ ar: 'بَ', tr: 'ba' });
    expect(syllable('ba', 'an')).toMatchObject({ ar: 'بًا', tr: 'ban' });
    expect(syllable('alif', 'i').ar).toBe('إِ');
    expect(syllable('qaf', 'sukun')).toMatchObject({ ar: 'أَقۡ', tr: 'aq' });
  });
});

describe('progress', () => {
  beforeEach(() => progressStore.reset());

  it('records quiz results and keeps the best score', () => {
    progressStore.recordQuiz('letters-1', 50, new Date(2026, 0, 1));
    expect(progressStore.get().lessons['letters-1']).toMatchObject({ completed: false, best: 50, attempts: 1 });
    progressStore.recordQuiz('letters-1', 80, new Date(2026, 0, 2));
    progressStore.recordQuiz('letters-1', 60, new Date(2026, 0, 2));
    expect(progressStore.get().lessons['letters-1']).toMatchObject({ completed: true, best: 80, attempts: 3 });
    expect(progressStore.get().days).toEqual(['2026-01-01', '2026-01-02']);
  });

  it('persists to localStorage', () => {
    progressStore.recordQuiz('vowels-1', 100);
    const saved = JSON.parse(localStorage.getItem('iqraharf.progress.v1')!);
    expect(saved.lessons['vowels-1'].best).toBe(100);
  });

  it('rejects files that are not backups', () => {
    expect(() => parseProgress({ hello: 1 })).toThrow();
    expect(() => parseProgress('x')).toThrow();
    const p = parseProgress({ version: 1, lessons: { a: { completed: true, best: 250, attempts: 2, last: '' } }, days: ['2026-01-01', 'bad'] });
    expect(p.lessons.a.best).toBe(100);
    expect(p.days).toEqual(['2026-01-01']);
  });

  it('counts a streak ending today or yesterday', () => {
    const today = new Date(2026, 5, 10);
    expect(streak(['2026-06-08', '2026-06-09', '2026-06-10'], today)).toBe(3);
    expect(streak(['2026-06-08', '2026-06-09'], today)).toBe(2);
    expect(streak(['2026-06-07'], today)).toBe(0);
  });
});

describe('audio resolution', () => {
  const m: AudioManifest = {
    version: 1,
    sources: {
      kfgqpc: { label: '', reciter: null, licence: '', ayahUrlTemplate: null },
      contracted: { label: '', reciter: null, licence: '', ayahUrlTemplate: null },
    },
    clips: {
      'letter.ba': { source: 'contracted', file: 'letters/ba.mp3', status: 'ready', text: 'ب' },
      'letter.ta': { source: 'contracted', file: 'letters/ta.mp3', status: 'missing', text: 'ت' },
      'ayah.112.3': { source: 'kfgqpc', file: 'ayah/112003.mp3', status: 'ready', text: '' },
      'word.112.3.يَلِدۡ': { source: 'kfgqpc', file: 'x', status: 'missing', text: '', from: 'ayah.112.3', start: 1.2, end: 2 },
      'word.112.3.لَمۡ': { source: 'kfgqpc', file: 'x', status: 'missing', text: '', from: 'ayah.112.3', start: null, end: null },
    },
  };
  it('plays ready clips and hides missing ones', () => {
    expect(resolveClip(m, 'letter.ba')).toEqual({ url: '/audio/letters/ba.mp3' });
    expect(resolveClip(m, 'letter.ta')).toBeNull();
  });
  it('plays words as segments of the verse, or the whole verse until timed', () => {
    expect(resolveClip(m, 'word.112.3.يَلِدۡ')).toEqual({ url: '/audio/ayah/112003.mp3', start: 1.2, end: 2 });
    expect(resolveClip(m, 'word.112.3.لَمۡ')).toEqual({ url: '/audio/ayah/112003.mp3' });
  });
  it('fills the verse URL template', () => {
    const t = { ...m, sources: { ...m.sources, kfgqpc: { ...m.sources.kfgqpc, ayahUrlTemplate: 'https://cdn.example/{sss}{aaa}.mp3' } } };
    expect(resolveClip(t, 'ayah.2.255')).toEqual({ url: 'https://cdn.example/002255.mp3' });
  });
});
