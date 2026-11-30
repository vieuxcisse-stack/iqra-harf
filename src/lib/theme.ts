import { storage } from './storage';

/**
 * Appearance modes. `iqraharf.theme` keeps its old values ('light', 'dark') and gains 'night'.
 * System is stored as no value at all, exactly as before, so older saved choices still work.
 */
export type Appearance = 'light' | 'dark' | 'night' | 'system';
export const APPEARANCES: Appearance[] = ['light', 'dark', 'night', 'system'];

export function savedAppearance(): Appearance {
  const v = storage.get('theme');
  return v === 'light' || v === 'dark' || v === 'night' ? v : 'system';
}

/** Puts a mode on <html data-theme>, where the CSS tokens pick it up. */
export function applyAppearance(a: Appearance) {
  const root = document.documentElement;
  if (a === 'system') delete root.dataset.theme;
  else root.dataset.theme = a;
}

export function setAppearance(a: Appearance) {
  if (a === 'system') storage.remove('theme');
  else storage.set('theme', a);
  applyAppearance(a);
}

/** Reading surfaces behind the Qur'an text in the reader (`iqraharf.surface`). */
export type Surface = 'paper' | 'parchment' | 'sage';
export const SURFACES: Surface[] = ['paper', 'parchment', 'sage'];

export function savedSurface(): Surface {
  const v = storage.get('surface');
  return v === 'parchment' || v === 'sage' ? v : 'paper';
}
