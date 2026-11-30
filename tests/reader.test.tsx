import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '../src/i18n';
import { TRANSLATIONS } from '../src/content/translations';
import { savedAppearance, setAppearance, savedSurface } from '../src/lib/theme';
import { storage } from '../src/lib/storage';

vi.mock('virtual:pwa-register/react', () => ({ useRegisterSW: () => ({ needRefresh: [false], updateServiceWorker: () => {} }) }));

const pub = join(__dirname, '..', 'public');
// Serve the real files from public/, so the reader loads actual text, translations and the manifest.
globalThis.fetch = vi.fn((url: string) => {
  try {
    return Promise.resolve(new Response(readFileSync(join(pub, String(url))), { status: 200 }));
  } catch {
    return Promise.resolve(new Response('null', { status: 404 }));
  }
}) as unknown as typeof fetch;

// A stand-in for <audio>: play() resolves at once and the test fires 'ended' by hand.
const players: FakeAudio[] = [];
class FakeAudio extends EventTarget {
  src = '';
  paused = true;
  currentTime = 0;
  readyState = 4;
  preload = '';
  constructor() {
    super();
    players.push(this);
  }
  play() {
    this.paused = false;
    return Promise.resolve();
  }
  pause() {
    this.paused = true;
  }
  end() {
    this.paused = true;
    this.dispatchEvent(new Event('ended'));
  }
}
globalThis.Audio = FakeAudio as unknown as typeof Audio;
Element.prototype.scrollIntoView = vi.fn();

const { routes } = await import('../src/App');

const renderAt = (path: string, lang: 'fr' | 'en' = 'en') =>
  render(
    <I18nProvider lang={lang}>
      <RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />
    </I18nProvider>,
  );

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe('translations data', () => {
  const quran = (n: number) => JSON.parse(readFileSync(join(pub, 'data', 'quran', `${n}.json`), 'utf8')) as string[];
  it.each(Object.values(TRANSLATIONS).map((t) => [t.edition]))('%s has every verse of every surah', (edition) => {
    const dir = join(pub, 'data', 'translations', edition);
    expect(readdirSync(dir)).toHaveLength(114);
    for (let n = 1; n <= 114; n++) {
      const tr = JSON.parse(readFileSync(join(dir, `${n}.json`), 'utf8')) as string[];
      expect(tr.length, `surah ${n}`).toBe(quran(n).length);
      expect(tr.every((v) => typeof v === 'string' && v.trim().length > 0)).toBe(true);
    }
  });
  it('flags every translation whose licence is not cleared for commercial use', () => {
    for (const t of Object.values(TRANSLATIONS)) expect(['yes', 'permission-needed']).toContain(t.commercial);
    const doc = readFileSync(join(__dirname, '..', 'docs', 'LICENSES.md'), 'utf8');
    for (const t of Object.values(TRANSLATIONS)) expect(doc).toContain(t.edition);
  });
});

describe('appearance', () => {
  it('keeps old theme values and stores System as no value', () => {
    storage.set('theme', 'dark');
    expect(savedAppearance()).toBe('dark');
    setAppearance('night');
    expect(storage.get('theme')).toBe('night');
    expect(document.documentElement.dataset.theme).toBe('night');
    setAppearance('system');
    expect(storage.get('theme')).toBeNull();
    expect(document.documentElement.dataset.theme).toBeUndefined();
    expect(savedAppearance()).toBe('system');
  });
  it('defaults the reading surface to crisp paper', () => {
    expect(savedSurface()).toBe('paper');
    storage.set('surface', 'sage');
    expect(savedSurface()).toBe('sage');
  });
  it('offers four modes in the top bar menu', async () => {
    renderAt('/');
    fireEvent.click(screen.getByRole('button', { name: /Appearance/ }));
    const items = screen.getAllByRole('menuitemradio');
    expect(items.map((i) => i.querySelector('strong')?.textContent)).toEqual(['Light', 'Dark', 'Night', 'System']);
    fireEvent.click(items[2]);
    expect(document.documentElement.dataset.theme).toBe('night');
  });
});

describe('reader', () => {
  it('shows one card per verse with play and replay when autoplay is off', async () => {
    const { container } = renderAt('/lire/112');
    await screen.findByText('Verse 4');
    expect(container.querySelectorAll('.ayah-card')).toHaveLength(4);
    expect(container.querySelector('.reciter')?.textContent?.trim()).toBe('Recitation: Sheikh ʿAlī al-Ḥudhayfī');
    expect(screen.getAllByRole('button', { name: 'Replay from the start' })).toHaveLength(4);
  });

  it('shows the translation under each verse in the interface language', async () => {
    storage.set('translation', 'on');
    const { container, unmount } = renderAt('/lire/112', 'fr');
    await screen.findByText('Traduction : Muhammad Hamidullah');
    await vi.waitFor(() => expect(container.querySelectorAll('.tr')).toHaveLength(4));
    expect(container.querySelector('.tr')?.getAttribute('lang')).toBe('fr');
    unmount();
    const en = renderAt('/lire/112', 'en');
    await screen.findByText('Translation: Saheeh International');
    await vi.waitFor(() => expect(en.container.querySelector('.tr')?.textContent).toContain('Say, "He is Allah'));
  });

  it('saves each switch under its own key and keeps the old ones', async () => {
    renderAt('/lire/112');
    await screen.findByText('Verse 1');
    fireEvent.click(screen.getByRole('switch', { name: 'Autoplay' }));
    fireEvent.click(screen.getByRole('switch', { name: 'Translation' }));
    fireEvent.click(screen.getByRole('switch', { name: 'Tajwīd colours' }));
    expect(storage.get('autoplay')).toBe('on');
    expect(storage.get('translation')).toBe('on');
    expect(storage.get('tajwid')).toBe('off');
  });

  it('flows from verse to verse when autoplay is on', async () => {
    storage.set('autoplay', 'on');
    const { container } = renderAt('/lire/112');
    const start = await screen.findByRole('button', { name: 'Play the surah' });
    await vi.waitFor(() => expect((start as HTMLButtonElement).disabled).toBe(false));
    expect(container.querySelector('.mushaf.passage')).toBeTruthy();
    expect(container.querySelector('.ayah-card')).toBeNull();
    await act(async () => fireEvent.click(start));
    const player = players[0];
    expect(player.src).toContain('112001');
    await act(async () => player.end());
    expect(player.src).toContain('112002');
    expect(container.querySelector('[data-ayah="2"]')?.className).toContain('is-active');
    await act(async () => player.end());
    await act(async () => player.end());
    expect(player.src).toContain('112004');
    await act(async () => player.end());
    // The surah is over: nothing plays and the button offers to start again.
    expect(player.paused).toBe(true);
    expect(screen.getByRole('button', { name: 'Play the surah' })).toBeTruthy();
  });
});
