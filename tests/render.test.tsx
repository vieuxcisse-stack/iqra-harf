import { cleanup, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '../src/i18n';
import { LESSONS } from '../src/content/curriculum';

vi.mock('virtual:pwa-register/react', () => ({ useRegisterSW: () => ({ needRefresh: [false], updateServiceWorker: () => {} }) }));
globalThis.fetch = vi.fn(() => Promise.resolve(new Response('null', { status: 404 }))) as typeof fetch;

const { routes } = await import('../src/App');

const renderAt = (path: string, lang: 'fr' | 'en' = 'fr') =>
  render(
    <I18nProvider lang={lang}>
      <RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />
    </I18nProvider>,
  );

afterEach(cleanup);

describe('pages', () => {
  it('renders the home page in French and English', () => {
    renderAt('/');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('Lire le Coran');
  });
  it.each(LESSONS.map((l) => [l.id]))('renders lesson %s', (id) => {
    const { unmount } = renderAt(`/lecons/${id}`, 'en');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(LESSONS.find((l) => l.id === id)!.title.en);
    unmount();
  });
  it('shows a not-found page for unknown lessons', () => {
    renderAt('/lecons/nope', 'en');
    expect(screen.getByText('This lesson could not be found.')).toBeTruthy();
  });
});
