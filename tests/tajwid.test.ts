import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LESSONS } from '../src/content/curriculum';
import { annotate, rulesIn, type Rule } from '../src/lib/tajwid';

const verse = (ref: string) => {
  const [s, a] = ref.split(':').map(Number);
  return (JSON.parse(readFileSync(join(__dirname, '..', 'public', 'data', 'quran', `${s}.json`), 'utf8')) as string[])[a - 1];
};

// Tags whose rule the detector is expected to find inside the example.
const DETECTABLE: Rule[] = ['izhar', 'idgham-g', 'idgham-ng', 'iqlab', 'ikhfa', 'ikhfa-shafawi', 'idgham-shafawi', 'izhar-shafawi', 'ghunna', 'qalqala', 'madd-6'];

const cases = LESSONS.flatMap((l) =>
  l.blocks.flatMap((b) => (b.kind === 'examples' ? b.items : [])).filter((e) => e.ref && e.tag && DETECTABLE.includes(e.tag as Rule)).map((e) => [l.id, e.ref!, e.ar, e.tag as Rule] as const),
);

describe('tajwid detector', () => {
  it('has examples to check', () => expect(cases.length).toBeGreaterThan(40));

  it.each(cases)('%s %s: finds %s → %s', (_l, ref, ar, tag) => {
    const v = verse(ref);
    const at = v.indexOf(ar);
    // When stopping, qalqala at the end of an example only applies if it ends the verse.
    expect(rulesIn(v, at, at + ar.length)).toContain(tag);
  });

  it('finds the long madd before a hamza as 4–5 counts', () => {
    const v = verse('110:1');
    const word = 'جَا\u0653ءَ';
    const at = v.indexOf(word);
    expect(at).toBeGreaterThan(-1);
    expect(rulesIn(v, at, at + word.length)).toContain('madd-4');
  });

  it('keeps every character', () => {
    for (const s of [1, 2, 112, 113, 114]) {
      const surah: string[] = JSON.parse(readFileSync(join(__dirname, '..', 'public', 'data', 'quran', `${s}.json`), 'utf8'));
      for (const v of surah) expect(annotate(v).map((x) => x.text).join('')).toBe(v);
    }
  });

  it('marks the silent lām of a sun letter', () => {
    const segs = annotate('قُلۡ أَعُوذُ بِرَبِّ ٱلنَّاسِ');
    expect(segs.find((s) => s.rule === 'silent')?.text).toBe('ل');
  });
});
