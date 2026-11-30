import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Every tajwīd colour must stand out on every reading surface in every mode, including the tint
 * behind the verse being recited. Thin harakāt and alif waṣl need far more than the 3:1 large-text minimum.
 */
const css = readFileSync(resolve(process.cwd(), 'src/styles.css'), 'utf8');
const at = (marker: string) => css.indexOf(marker);
const blocks = {
  light: css.slice(0, at('@media (prefers-color-scheme: dark)')),
  'dark (system)': css.slice(at('@media (prefers-color-scheme: dark)'), at(":root[data-theme='dark']")),
  dark: css.slice(at(":root[data-theme='dark']"), at(":root[data-theme='night']")),
  night: css.slice(at(":root[data-theme='night']"), at(":root[data-theme='night']") + 4000),
};
const token = (block: string, name: string) => {
  const m = block.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!m) throw new Error(`--${name} missing`);
  return m[1];
};
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lum = (h: string) => {
  const [r, g, b] = rgb(h).map((v) => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const mix = (a: string, b: string, p: number) =>
  '#' + rgb(a).map((v, i) => Math.round(v * p + rgb(b)[i] * (1 - p)).toString(16).padStart(2, '0')).join('');

const RULES = ['izhar', 'idgham', 'iqlab', 'ikhfa', 'ghunna', 'qalqala', 'madd', 'heavy', 'light'];
const SURFACES = ['sf-paper', 'sf-parchment', 'sf-sage'];

describe('tajwīd colour contrast', () => {
  for (const [mode, block] of Object.entries(blocks)) {
    const min = mode === 'light' ? 5 : 6.5;
    const primary = token(block, 'primary');
    const backgrounds = [
      ...['bg', 'surface', 'surface-2', ...SURFACES].map((n) => [n, token(block, n)] as const),
      ...SURFACES.map((n) => [`${n} + playing tint`, mix(primary, token(block, n), 0.09)] as const),
    ];
    it(`${mode}: every rule colour keeps ${min}:1 and silent letters 4.5:1 on every surface`, () => {
      for (const [name, target] of [...RULES.map((r) => [r, min] as const), ['silent', 4.5] as const]) {
        for (const [bgName, bg] of backgrounds) {
          const c = contrast(token(block, `tj-${name}`), bg);
          expect(c, `${name} on ${bgName} (${mode})`).toBeGreaterThanOrEqual(target);
        }
      }
    });
  }

  for (const [mode, block] of Object.entries(blocks)) {
    it(`${mode}: silent letters still read as lighter than the ink`, () => {
      expect(contrast(token(block, 'tj-silent'), token(block, 'ink'))).toBeGreaterThanOrEqual(1.8);
    });
  }

  it('silent letters are a solid colour, never faded with opacity', () => {
    expect(css).toMatch(/\.tj\[data-rule='silent'\] \{ color: var\(--tj-silent\); \}/);
  });
});
