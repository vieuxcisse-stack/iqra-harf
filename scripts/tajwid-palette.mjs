#!/usr/bin/env node
/**
 * Builds the tajwīd colour palettes: one set per mode (Light, Dark, Night) and per reading surface
 * (Paper, Parchment, Sage), and writes them into src/styles.css between the
 * "tajwid-palette:start" and "tajwid-palette:end" markers.
 *
 * Each rule keeps a fixed hue (so green always means ghunna), and the script picks the most vivid
 * version of that hue that still has at least MIN_CONTRAST against the surface and against the
 * playing-verse tint, and stays well apart from the ink, so the colour reads as a colour and never
 * as plain text. tests/tajwid-contrast.test.ts checks the result.
 *
 * Run: node scripts/tajwid-palette.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Against the surface and the playing tint. Dark modes aim brighter so the colours glow. */
export const MIN_CONTRAST = { light: 4.5, dark: 5.5, night: 5 };
/**
 * Contrast against the ink: keeps coloured letters from looking like plain text. Night's ink is
 * dimmed on purpose, so there is less room between it and the background.
 */
export const MIN_FROM_INK = { light: 2, dark: 1.8, night: 1.6 };

/** Hue (OKLCH degrees) and target chroma of each rule. Hues are spread around the wheel. */
const RULES = {
  madd: { h: 27, c: 0.2 }, // red
  ikhfa: { h: 62, c: 0.17 }, // orange
  ghunna: { h: 150, c: 0.17 }, // green
  qalqala: { h: 205, c: 0.13 }, // teal
  silent: { h: 255, c: 0.12 }, // steel blue (izhar is never coloured in the Qur'an text)
  idgham: { h: 305, c: 0.2 }, // violet
  iqlab: { h: 350, c: 0.2 }, // magenta
};

const MODES = {
  light: { name: 'light', ink: '#1d2826', primary: '#0f5e57', paper: '#ffffff', parchment: '#f8f3e6', sage: '#f2f5ed', extra: ['#fbf8f1', '#f4efe3'] },
  dark: { name: 'dark', ink: '#ebe6da', primary: '#5fbcae', paper: '#172120', parchment: '#221e17', sage: '#18231d', extra: ['#0f1615', '#1d2928'] },
  night: { name: 'night', ink: '#c2bcb0', primary: '#58aa9d', paper: '#0c0f0f', parchment: '#13110d', sage: '#0c120e', extra: ['#000000', '#121717'] },
};
const SURFACES = ['paper', 'parchment', 'sage'];

// --- colour maths -------------------------------------------------------------------------------
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgbHex = (rgb) => '#' + rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const gam = (v) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
export const luminance = (h) => {
  const [r, g, b] = hexRgb(h).map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
export const mix = (a, b, p) => rgbHex(hexRgb(a).map((v, i) => v * p + hexRgb(b)[i] * (1 - p)));

function oklchToRgb(L, C, H) {
  const a = C * Math.cos((H * Math.PI) / 180);
  const b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}
/** Most vivid in-gamut colour at this lightness and hue, up to chroma `c`. */
function vivid(L, c, H) {
  for (let C = c; C >= 0; C -= 0.002) {
    const rgb = oklchToRgb(L, C, H);
    if (rgb.every((v) => v >= -0.0005 && v <= 1.0005)) return rgbHex(rgb.map((v) => gam(Math.min(1, Math.max(0, v)))));
  }
  return rgbHex(oklchToRgb(L, 0, H).map((v) => gam(Math.min(1, Math.max(0, v)))));
}

// --- palette ------------------------------------------------------------------------------------
/** Backgrounds a colour must stand out on: the surface and the playing-verse tint on it. */
export const backgroundsFor = (mode, surface) => [mode[surface], mix(mode.primary, mode[surface], 0.09)];

function pick(mode, bgs, { h, c }) {
  const dark = mode !== MODES.light;
  // Light: start pale and darken; dark modes: start deep and lighten. Stop at the first colour that
  // passes, which is the most vivid one that does.
  for (let i = 0; i <= 100; i++) {
    const L = dark ? 0.55 + i * 0.004 : 0.75 - i * 0.004;
    const col = vivid(L, c, h);
    if (bgs.every((bg) => contrast(col, bg) >= MIN_CONTRAST[mode.name]) && contrast(col, mode.ink) >= MIN_FROM_INK[mode.name]) return col;
  }
  throw new Error(`No colour for hue ${h} in ${mode.name}`);
}

export function build() {
  const out = {};
  for (const [name, mode] of Object.entries(MODES)) {
    out[name] = {};
    for (const s of SURFACES) {
      out[name][s] = Object.fromEntries(Object.entries(RULES).map(([r, spec]) => [r, pick(mode, backgroundsFor(mode, s), spec)]));
    }
    // Outside the reader (lessons, legend): the page and card colours of the mode.
    const page = [mode.paper, ...mode.extra];
    out[name].page = Object.fromEntries(Object.entries(RULES).map(([r, spec]) => [r, pick(mode, page, spec)]));
  }
  return out;
}

function css(p) {
  const decl = (set, ind) => Object.entries(set).map(([r, v]) => `${ind}--tj-${r}: ${v};`).join('\n');
  const block = (sel, set, ind = '') => `${ind}${sel} {\n${decl(set, ind + '  ')}\n${ind}}`;
  const forMode = (m, prefix, ind = '') =>
    [
      block(prefix ? `${prefix}` : ':root', p[m].page, ind),
      ...SURFACES.map((s) => block(`${prefix ? prefix + ' ' : ''}.reader${s === 'paper' ? '' : `[data-surface='${s}']`}`, p[m][s], ind)),
    ].join('\n');
  return [
    '/* tajwid-palette:start (generated by scripts/tajwid-palette.mjs, do not edit by hand) */',
    forMode('light', ''),
    "@media (prefers-color-scheme: dark) {",
    forMode('dark', ":root:not([data-theme='light'])", '  '),
    '}',
    forMode('dark', ":root[data-theme='dark']"),
    forMode('night', ":root[data-theme='night']"),
    '/* tajwid-palette:end */',
  ].join('\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const p = build();
  const file = new URL('../src/styles.css', import.meta.url);
  const src = readFileSync(file, 'utf8');
  const re = /\/\* tajwid-palette:start[\s\S]*?tajwid-palette:end \*\//;
  const next = re.test(src) ? src.replace(re, css(p)) : src.replace('/* Tajwid colouring */', css(p) + '\n\n/* Tajwid colouring */');
  writeFileSync(file, next);
  for (const [m, sets] of Object.entries(p)) for (const [s, set] of Object.entries(sets)) console.log(m.padEnd(6), s.padEnd(10), Object.entries(set).map(([r, v]) => `${r} ${v}`).join('  '));
}
