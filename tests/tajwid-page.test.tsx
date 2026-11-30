import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '../src/i18n';

vi.mock('virtual:pwa-register/react', () => ({ useRegisterSW: () => ({ needRefresh: [false], updateServiceWorker: () => {} }) }));
globalThis.fetch = vi.fn(() => Promise.resolve(new Response('null', { status: 404 }))) as typeof fetch;

const { routes } = await import('../src/App');

const renderAt = (path: string, lang: 'fr' | 'en' = 'en') => {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const view = render(
    <I18nProvider lang={lang}>
      <RouterProvider router={router} />
    </I18nProvider>,
  );
  return { ...view, router };
};

afterEach(cleanup);

describe('tajwīd rules page', () => {
  it('shows all 26 cards in three levels', () => {
    const { container } = renderAt('/tajwid');
    expect(container.querySelectorAll('article.rule-card')).toHaveLength(26);
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(['Essential', 'Core reader', 'Deep dive']);
  });

  it('filters by level', () => {
    const { container } = renderAt('/tajwid');
    fireEvent.click(screen.getByRole('button', { name: /Core reader/ }));
    const ids = [...container.querySelectorAll('article.rule-card')].map((a) => a.id);
    expect(ids).toHaveLength(8);
    expect(ids[0]).toBe('qalqala');
  });

  it('searches English, French and transliterated Arabic', () => {
    const { container } = renderAt('/tajwid?q=ikhfa', 'fr');
    const ids = () => [...container.querySelectorAll('article.rule-card')].map((a) => a.id);
    expect(ids()).toContain('ikhfa');
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'lettres solaires' } });
    expect(ids()).toEqual(['moon-sun-letters']);
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'zzzz' } });
    expect(ids()).toEqual([]);
    expect(screen.getByText(/Aucune règle ne correspond/)).toBeTruthy();
  });

  it('links each example to its verse in the reader', () => {
    const { container } = renderAt('/tajwid');
    const links = [...container.querySelectorAll<HTMLAnchorElement>('#madd a.see')].map((a) => a.getAttribute('href'));
    expect(links).toEqual(['/lire/2?v=30', '/lire/110?v=1', '/lire/51?v=21', '/lire/1?v=7']);
  });

  it('is in the navigation, and /regles leads to it', () => {
    const { router } = renderAt('/regles', 'fr');
    expect(router.state.location.pathname).toBe('/tajwid');
    expect(screen.getAllByRole('link', { name: 'Tajwīd' }).length).toBeGreaterThan(0);
  });
});
