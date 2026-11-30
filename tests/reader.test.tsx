import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '../src/i18n';
import { TRANSLATIONS } from '../src/content/translations';
import { savedAppearance, setAppearance, savedSurface } from '../src/lib/theme';
import { storage } from '../src/lib/storage';
import { getRecitation, resetRecitation, readBookmark } from '../src/lib/recitation';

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
  ended = false;
  duration = 8;
  playbackRate = 1;
  pause() {
    if (this.paused) return;
    this.paused = true;
    this.dispatchEvent(new Event('pause'));
  }
  end() {
    this.paused = true;
    this.ended = true;
    this.dispatchEvent(new Event('ended'));
    this.ended = false;
  }
}
globalThis.Audio = FakeAudio as unknown as typeof Audio;

// Lock-screen controls: record the handlers the app installs.
const handlers: Record<string, (d: { seekTime?: number }) => void> = {};
const session = {
  metadata: null as null | { title: string; artist: string },
  playbackState: 'none',
  setActionHandler: (a: string, fn: (d: { seekTime?: number }) => void) => (handlers[a] = fn),
  setPositionState: vi.fn(),
};
Object.defineProperty(navigator, 'mediaSession', { value: session, configurable: true });
globalThis.MediaMetadata = class {
  constructor(init: object) {
    Object.assign(this, init);
  }
} as unknown as typeof MediaMetadata;
Element.prototype.scrollIntoView = vi.fn();
window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;

const { routes } = await import('../src/App');

const renderAt = (path: string, lang: 'fr' | 'en' = 'en') =>
  render(
    <I18nProvider lang={lang}>
      <RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />
    </I18nProvider>,
  );

beforeEach(() => {
  localStorage.clear();
  resetRecitation();
  players[0]?.pause();
});
afterEach(cleanup);

describe('translations data', () => {
  const quran = (n: number) => JSON.parse(readFileSync(join(pub, 'data', 'quran', `${n}.json`), 'utf8')) as string[];
  it.each(Object.values(TRANSLATIONS).flat().map((t) => [t.edition]))('%s has every verse of every surah', (edition) => {
    const dir = join(pub, 'data', 'translations', edition);
    expect(readdirSync(dir)).toHaveLength(114);
    for (let n = 1; n <= 114; n++) {
      const tr = JSON.parse(readFileSync(join(dir, `${n}.json`), 'utf8')) as string[];
      expect(tr.length, `surah ${n}`).toBe(quran(n).length);
      expect(tr.every((v) => typeof v === 'string' && v.trim().length > 0)).toBe(true);
    }
  });
  it('flags every translation whose licence is not cleared for commercial use', () => {
    for (const t of Object.values(TRANSLATIONS).flat()) expect(['yes', 'permission-needed']).toContain(t.commercial);
    const doc = readFileSync(join(__dirname, '..', 'docs', 'LICENSES.md'), 'utf8');
    for (const t of Object.values(TRANSLATIONS).flat()) expect(doc).toContain(t.edition);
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

const player = () => players[0];
const ready = async (name: string | RegExp) => {
  const b = (await screen.findByRole('button', { name })) as HTMLButtonElement;
  await waitFor(() => expect(b.disabled).toBe(false));
  return b;
};

describe('reader', () => {
  it('shows one card per verse with play, replay and its place in the surah', async () => {
    const { container } = renderAt('/lire/112');
    await waitFor(() => expect(container.querySelectorAll('.ayah-card')).toHaveLength(4));
    expect(container.querySelector('.reciter')?.textContent?.trim()).toBe('Recitation: Sheikh ʿAlī al-Ḥudhayfī');
    expect(screen.getAllByRole('button', { name: /^Replay from the start/ })).toHaveLength(4);
    expect([...container.querySelectorAll('.ayah-card .ayah-place')].map((e) => e.textContent)).toEqual(['1/4', '2/4', '3/4', '4/4']);
    expect(screen.getByRole('article', { name: 'Verse 3 of 4' })).toBeTruthy();
  });

  it('plays one verse alone from its card', async () => {
    renderAt('/lire/112');
    const b = await ready(/^Play verse 2 ·/);
    await act(async () => fireEvent.click(b));
    expect(player().src).toContain('112002');
    await act(async () => player().end());
    expect(getRecitation()?.playing).toBe(false);
    expect(player().src).toContain('112002');
  });

  it('shows the translation under each verse in the interface language', async () => {
    storage.set('translation', 'on');
    const { container, unmount } = renderAt('/lire/112', 'fr');
    await screen.findByText('Traduction : Muhammad Hamidullah');
    await waitFor(() => expect(container.querySelectorAll('.tr')).toHaveLength(4));
    expect(container.querySelector('.tr')?.getAttribute('lang')).toBe('fr');
    unmount();
    const en = renderAt('/lire/112', 'en');
    await screen.findByText('Translation: Saheeh International');
    await waitFor(() => expect(en.container.querySelector('.tr')?.textContent).toContain('Say, "He is Allah'));
  });

  it('switches the English translation to the public-domain Pickthall', async () => {
    storage.set('translation', 'on');
    const { container } = renderAt('/lire/112', 'en');
    fireEvent.click(screen.getByRole('button', { name: /^Settings/ }));
    fireEvent.click(screen.getByRole('radio', { name: /Marmaduke Pickthall/ }));
    await screen.findByText('Translation: Marmaduke Pickthall');
    await waitFor(() => expect(container.querySelector('.tr')?.textContent).toBe('Say: He is Allah, the One'));
    expect(storage.get('translationEdition.en')).toBe('en-pickthall');
  });

  it('keeps every setting in one popover that closes on its own', async () => {
    const { container } = renderAt('/lire/112');
    const pill = screen.getByRole('button', { name: /^Settings/ });
    // The legend lives in the popover now, not above the text.
    expect(container.querySelector('.reader > .legend')).toBeNull();
    fireEvent.click(pill);
    expect(pill.getAttribute('aria-expanded')).toBe('true');
    const pop = screen.getByRole('region', { name: 'Settings' });
    expect(pop.querySelector('.legend')).toBeTruthy();
    // A change, then 3.5 seconds idle: it closes.
    fireEvent.click(screen.getByRole('radio', { name: /Parchment/ }));
    expect(storage.get('surface')).toBe('parchment');
    await waitFor(() => expect(pill.getAttribute('aria-expanded')).toBe('false'), { timeout: 4500 });
    // A tap on the text closes it too.
    fireEvent.click(pill);
    fireEvent.pointerDown(container.querySelector('.ayah-cards')!);
    expect(pill.getAttribute('aria-expanded')).toBe('false');
    // So does Play.
    fireEvent.click(pill);
    const play = await ready('Play verse 1');
    await act(async () => fireEvent.click(play));
    expect(pill.getAttribute('aria-expanded')).toBe('false');
  }, 10000);

  it('saves each switch under its own key and keeps the old ones', async () => {
    renderAt('/lire/112');
    fireEvent.click(screen.getByRole('button', { name: /^Settings/ }));
    fireEvent.click(screen.getByRole('switch', { name: /^Autoplay/ }));
    fireEvent.click(screen.getByRole('switch', { name: /^Translation/ }));
    fireEvent.click(screen.getByRole('switch', { name: /^Tajwīd colours/ }));
    fireEvent.click(screen.getByRole('switch', { name: /^Whole Qur'an \(1 to 114\)/ }));
    expect(storage.get('autoplay')).toBe('on');
    expect(storage.get('translation')).toBe('on');
    expect(storage.get('tajwid')).toBe('off');
    expect(storage.get('wholeQuran')).toBe('on');
  });

  it('shows one clear badge for the playback mode, and says On or Off on every switch', async () => {
    const { container } = renderAt('/lire/112');
    const badge = () => container.querySelectorAll('.settings-pill .mode-badge');
    expect(badge()).toHaveLength(1);
    expect(badge()[0].textContent).toBe('1 verse');
    expect(badge()[0].classList.contains('is-on')).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: /^Settings/ }));
    const auto = screen.getByRole('switch', { name: /^Autoplay/ });
    expect(auto.closest('label')?.querySelector('.switch-word')?.textContent).toBe('Off');
    fireEvent.click(auto);
    expect(auto.closest('label')?.querySelector('.switch-word')?.textContent).toBe('On');
    expect(badge()[0].textContent).toBe('Auto');
    expect(badge()[0].classList.contains('is-on')).toBe(true);
    fireEvent.click(screen.getByRole('switch', { name: /^Whole Qur'an/ }));
    expect(badge()).toHaveLength(1);
    expect(badge()[0].textContent).toBe("Qur'an 1114");
    expect(badge()[0].querySelector('svg')).toBeTruthy();
  });

  it('flows verse to verse, then goes back to verse 1 ready for the next Play', async () => {
    storage.set('autoplay', 'on');
    const { container } = renderAt('/lire/112');
    const start = await ready('Play the surah');
    expect(container.querySelector('.mushaf.passage')).toBeTruthy();
    expect(container.querySelector('.ayah-card')).toBeNull();
    await act(async () => fireEvent.click(start));
    expect(player().src).toContain('112001');
    vi.mocked(window.scrollTo).mockClear();
    await act(async () => player().end());
    expect(player().src).toContain('112002');
    expect(container.querySelector('[data-ayah="2"]')?.className).toContain('is-active');
    expect(screen.getByText('verse 2/4')).toBeTruthy();
    // The page follows the verse being recited.
    await waitFor(() => expect(window.scrollTo).toHaveBeenCalled());
    await act(async () => player().end());
    await act(async () => player().end());
    expect(player().src).toContain('112004');
    await act(async () => player().end());
    // The surah is over: verse 1 is loaded, so Play (in the app or on the lock screen) starts there.
    expect(player().paused).toBe(true);
    expect(player().src).toContain('112001');
    expect(getRecitation()).toMatchObject({ surah: 112, ayah: 1, playing: false });
    await act(async () => handlers.play({}));
    expect(player().src).toContain('112001');
    expect(player().paused).toBe(false);
  });

  it('runs on into the next surah in whole-Qur\'an mode, and keeps a listening bookmark', async () => {
    storage.set('autoplay', 'on');
    storage.set('wholeQuran', 'on');
    const { container } = renderAt('/lire/113');
    await ready('Play the surah');
    const mark = container.querySelector('.ayah-text[data-ayah="5"] .ayah-mark')!;
    await act(async () => fireEvent.click(mark));
    expect(player().src).toContain('113005');
    await act(async () => player().end());
    expect(player().src).toContain('114001');
    expect(readBookmark()).toMatchObject({ surah: 114, ayah: 1, mode: 'quran' });
    // The lesson progress is untouched.
    expect(storage.get('progress.v1')).toBeNull();
    await screen.findByRole('heading', { level: 1, name: 'An-Nas' });
  });

  it('answers the lock-screen next, previous and seek controls', async () => {
    storage.set('autoplay', 'on');
    renderAt('/lire/112');
    const play = await ready('Play the surah');
    await act(async () => fireEvent.click(play));
    await act(async () => handlers.nexttrack({}));
    expect(player().src).toContain('112002');
    expect(session.metadata?.title).toContain('2/4');
    expect(session.metadata?.artist).toBe('Sheikh ʿAlī al-Ḥudhayfī');
    // Less than 3 seconds in: previous goes back a verse.
    player().currentTime = 1;
    await act(async () => handlers.previoustrack({}));
    expect(player().src).toContain('112001');
    // More than 3 seconds in: previous restarts the verse.
    await act(async () => handlers.nexttrack({}));
    player().currentTime = 5;
    await act(async () => handlers.previoustrack({}));
    expect(player().src).toContain('112002');
    expect(player().currentTime).toBe(0);
    handlers.seekto({ seekTime: 4 });
    expect(player().currentTime).toBe(4);
    expect(session.setPositionState).toHaveBeenCalled();
  });

  it('keeps reciting on other pages, with a mini-player', async () => {
    storage.set('autoplay', 'on');
    const { container } = renderAt('/lire/112');
    const play = await ready('Play the surah');
    await act(async () => fireEvent.click(play));
    expect(container.querySelector('.mini-player')).toBeNull();
    await act(async () => fireEvent.click(screen.getAllByRole('link', { name: /Lessons/ })[0]));
    const mini = await screen.findByRole('region', { name: 'Recitation playing' });
    expect(mini.textContent).toContain('Recitation: Sheikh ʿAlī al-Ḥudhayfī');
    expect(player().paused).toBe(false);
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Pause' })));
    expect(player().paused).toBe(true);
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Stop and close' })));
    expect(screen.queryByRole('region', { name: 'Recitation playing' })).toBeNull();
  });
});
