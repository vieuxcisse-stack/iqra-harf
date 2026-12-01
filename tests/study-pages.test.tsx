import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '../src/i18n';

vi.mock('virtual:pwa-register/react', () => ({ useRegisterSW: () => ({ needRefresh: [false], updateServiceWorker: () => {} }) }));
globalThis.fetch = vi.fn(() => Promise.resolve(new Response('null', { status: 404 }))) as typeof fetch;

const { routes } = await import('../src/App');
const { favouritesStore, bookmarksStore, notesStore, goalsStore } = await import('../src/lib/userdata');

const renderAt = (path: string, lang: 'fr' | 'en' = 'en') =>
  render(
    <I18nProvider lang={lang}>
      <RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />
    </I18nProvider>,
  );

beforeEach(() => {
  localStorage.clear();
  [favouritesStore, bookmarksStore, notesStore, goalsStore].forEach((s) => s.reload());
});
afterEach(cleanup);

describe('footer', () => {
  it('links About, Support and Terms in both languages', () => {
    renderAt('/', 'fr');
    const footer = document.querySelector('.footer')!;
    expect([...footer.querySelectorAll('.footer-links a')].map((a) => a.textContent)).toEqual(['À propos', 'Aide', "Conditions d'utilisation"]);
    cleanup();
    renderAt('/', 'en');
    expect([...document.querySelectorAll('.footer-links a')].map((a) => a.getAttribute('href'))).toEqual(['/a-propos', '/support', '/terms']);
  });

  it('credits the designer with an external link', () => {
    renderAt('/', 'fr');
    const credit = document.querySelector('.footer-credit')!;
    expect(credit.textContent).toContain('© 2026 Iqra Harf. Conçu par Papa Cisse, www.ksmdigitalsystems.com');
    const a = credit.querySelector('a')!;
    expect(a.getAttribute('href')).toBe('https://www.ksmdigitalsystems.com');
    expect(a.getAttribute('target')).toBe('_blank');
    expect(a.getAttribute('rel')).toBe('noopener noreferrer');
  });
});

describe('notebook', () => {
  it('shows empty states that point to the reader', () => {
    renderAt('/carnet');
    expect(screen.getByRole('heading', { level: 1, name: 'My notebook' })).toBeTruthy();
    expect(screen.getByText(/No favourites yet/)).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: /Notes/ }));
    expect(screen.getByText(/No notes yet/)).toBeTruthy();
  });
  it('lists favourites with a sort selector, and searches notes', () => {
    favouritesStore.set('2:255', true, 2);
    favouritesStore.set('t:ikhfa', true, 3);
    notesStore.write('1:5', 'Revoir la ghunna', 4);
    notesStore.write('2:1', 'Huruf muqattaʿa', 5);
    renderAt('/carnet');
    expect(screen.getByRole('combobox', { name: 'Sort by' })).toBeTruthy();
    expect(screen.getAllByRole('button', { name: /Remove from favourites/ })).toHaveLength(2);
    fireEvent.click(screen.getByRole('tab', { name: /Notes/ }));
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search your notes' }), { target: { value: 'ghunna' } });
    expect(screen.getByText('Revoir la ghunna')).toBeTruthy();
    expect(screen.queryByText('Huruf muqattaʿa')).toBeNull();
  });
  it('removes a favourite in one tap', () => {
    favouritesStore.set('2:255', true, 2);
    renderAt('/carnet');
    fireEvent.click(screen.getByRole('button', { name: /Remove from favourites/ }));
    expect(favouritesStore.value('2:255')).toBeUndefined();
  });
});

describe('daily target', () => {
  it('offers presets and a custom number, and saves the choice', () => {
    renderAt('/progres');
    const group = screen.getByRole('group', { name: 'Verses a day' });
    fireEvent.click(group.querySelectorAll('button')[2]); // 10
    expect(goalsStore.get().daily).toBe(10);
    fireEvent.click(screen.getByRole('button', { name: 'Custom' }));
    fireEvent.change(screen.getByLabelText('Another number of verses'), { target: { value: '15' } });
    fireEvent.click(screen.getByRole('button', { name: 'Set' }));
    expect(goalsStore.get().daily).toBe(15);
    expect(screen.getByRole('switch', { name: /Remind me to read/ })).toBeTruthy();
  });
});

describe('share card', () => {
  it('appears on Home and Progress with a copy fallback', () => {
    renderAt('/');
    expect(screen.getByRole('heading', { name: 'Share Iqra Harf' })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Copy link/ })).toBeTruthy();
    cleanup();
    renderAt('/progres', 'fr');
    expect(screen.getByRole('heading', { name: 'Faites connaître Iqra Harf' })).toBeTruthy();
  });
});

describe('share card stays usable after sharing', () => {
  it('keeps Share, WhatsApp, Copy link and the address on the Profile page after a share', async () => {
    const share = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValue(new DOMException('busy', 'InvalidStateError'));
    Object.assign(navigator, { share, clipboard: { writeText: vi.fn(() => Promise.resolve()) } });
    renderAt('/profile');
    const shareBtn = () => screen.getByRole('button', { name: /^Share$/ });
    fireEvent.click(shareBtn());
    expect(await screen.findByText('Thank you for sharing.')).toBeTruthy();
    fireEvent.click(shareBtn());
    expect(await screen.findByText(/Link copied/)).toBeTruthy();
    expect(shareBtn()).toBeTruthy();
    expect(screen.getByRole('link', { name: /WhatsApp/ }).getAttribute('href')).toMatch(/^https:\/\/wa\.me\/\?text=.*iqraharf\.wise2know\.com/);
    expect(screen.getByRole('button', { name: /Copy link/ })).toBeTruthy();
    expect((screen.getByLabelText('Site address') as HTMLInputElement).value).toBe('https://iqraharf.wise2know.com');
    delete (navigator as { share?: unknown }).share;
  });
});

describe('support and terms', () => {
  it('renders the FAQ and a contact form with a hidden honeypot', () => {
    renderAt('/support');
    expect(screen.getByText('How do I install Iqra Harf and use it offline?')).toBeTruthy();
    expect(screen.getByText('What do the tajwīd colours mean?')).toBeTruthy();
    expect(screen.getByLabelText('Your email address')).toBeTruthy();
    const hp = document.querySelector('input[name="website"]')!;
    expect(hp.getAttribute('tabindex')).toBe('-1');
    expect(hp.closest('[aria-hidden="true"]')).toBeTruthy();
    // No backend yet: the form says so and cannot send.
    expect(screen.getByText(/opens very soon/)).toBeTruthy();
    expect((screen.getByRole('button', { name: /Send message/ }) as HTMLButtonElement).disabled).toBe(true);
  });
  it('renders the Terms in both languages with the licence facts', () => {
    renderAt('/terms');
    expect(screen.getByRole('heading', { level: 1, name: 'Terms and Conditions' })).toBeTruthy();
    expect(document.body.textContent).toMatch(/Saheeh International[\s\S]*non-commercial use only/);
    expect(document.body.textContent).toMatch(/Pickthall[\s\S]*public domain/);
    expect(document.body.textContent).toContain('Sheikh ʿAlī al-Ḥudhayfī');
    cleanup();
    renderAt('/conditions', 'fr');
    expect(screen.getByRole('heading', { level: 1, name: "Conditions d'utilisation" })).toBeTruthy();
  });
});
