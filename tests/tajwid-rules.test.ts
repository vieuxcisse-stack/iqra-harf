import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CARD_FOR_RULE, RULE_CARDS, TIERS } from '../src/content/tajwidRules';
import { SHOWN } from '../src/components/TajwidText';
import type { L10n } from '../src/types';

const surahs = new Map<number, string[]>();
const verse = (ref: string): string | undefined => {
  const [s, a] = ref.split(':').map(Number);
  if (!surahs.has(s)) surahs.set(s, JSON.parse(readFileSync(join(__dirname, '..', 'public', 'data', 'quran', `${s}.json`), 'utf8')));
  return surahs.get(s)![a - 1];
};

const texts = (): { where: string; v: L10n }[] =>
  RULE_CARDS.flatMap((c) => [
    { where: `${c.n} title`, v: c.title },
    { where: `${c.n} hold`, v: c.hold },
    { where: `${c.n} cue`, v: c.cue.text },
    { where: `${c.n} rule`, v: c.rule },
    ...(c.more ? [{ where: `${c.n} more`, v: c.more }] : []),
    ...(c.list ?? []).map((i) => ({ where: `${c.n} list`, v: i.text })),
    ...c.examples.flatMap((e) => (e.note ? [{ where: `${c.n} ${e.ref}`, v: e.note }] : [])),
  ]);

describe('tajwīd rules cards', () => {
  it('has 26 cards numbered in order, in three tiers (1 to 10, 11 to 18, 19 to 26)', () => {
    expect(RULE_CARDS.map((c) => c.n)).toEqual(Array.from({ length: 26 }, (_, i) => i + 1));
    for (const c of RULE_CARDS) expect(c.tier).toBe(c.n <= 10 ? 1 : c.n <= 18 ? 2 : 3);
    expect(TIERS.map((t) => t.tier)).toEqual([1, 2, 3]);
  });

  it('has unique slugs', () => {
    expect(new Set(RULE_CARDS.map((c) => c.slug)).size).toBe(26);
  });

  it.each(RULE_CARDS.flatMap((c) => c.examples.map((e) => [c.n, e.ref, e.ar] as const)))(
    'card %i: %s quotes the muṣḥaf verbatim (%s)',
    (_n, ref, ar) => {
      const v = verse(ref);
      expect(v, `no verse ${ref}`).toBeDefined();
      expect(v).toContain(ar);
    },
  );

  it('joins examples across a verse end only into the very next verse', () => {
    for (const c of RULE_CARDS)
      c.examples.forEach((e, i) => {
        if (!e.joinNext) return;
        const next = c.examples[i + 1];
        const [s, a] = e.ref.split(':').map(Number);
        expect(next.ref).toBe(`${s}:${a + 1}`);
        expect(verse(e.ref)!.endsWith(e.ar)).toBe(true);
        expect(verse(next.ref)!.startsWith(next.ar)).toBe(true);
      });
  });

  it('gives every card a cue, a rule, examples and both languages', () => {
    for (const c of RULE_CARDS) {
      expect(c.examples.length).toBeGreaterThan(0);
      expect(c.cue.ar.trim()).not.toBe('');
      expect(c.ar.trim()).not.toBe('');
    }
    for (const { where, v } of texts()) {
      expect(v.fr.trim(), where).not.toBe('');
      expect(v.en.trim(), where).not.toBe('');
    }
  });

  it('uses no em dashes in any card text', () => {
    for (const { where, v } of texts()) {
      expect(v.fr, where).not.toMatch(/—/);
      expect(v.en, where).not.toMatch(/—/);
    }
  });

  it('links every coloured reader rule to a card', () => {
    const slugs = new Set(RULE_CARDS.map((c) => c.slug));
    for (const r of SHOWN) expect(slugs.has(CARD_FOR_RULE[r]), r).toBe(true);
  });
});
