import { describe, expect, it } from 'vitest';
import { format } from '../src/i18n';
import { STRINGS } from '../src/i18n/strings';

describe('format plurals', () => {
  it('picks the singular or plural word by language', () => {
    expect(format('{n} {n:jour|jours}', { n: 0 }, 'fr')).toBe('0 jour');
    expect(format('{n} {n:jour|jours}', { n: 2 }, 'fr')).toBe('2 jours');
    expect(format('{n} {n:day|days}', { n: 0 }, 'en')).toBe('0 days');
    expect(format('{n} {n:day|days}', { n: 1 }, 'en')).toBe('1 day');
  });
  it('keeps plain placeholders and unknown ones', () => {
    expect(format('{a} and {b}', { a: 1 }, 'en')).toBe('1 and {b}');
  });
  it('has no em-dash in any UI string', () => {
    for (const lang of ['fr', 'en'] as const) for (const v of Object.values(STRINGS[lang])) expect(v).not.toContain('—');
  });
});
