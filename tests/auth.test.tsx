import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { STRINGS } from '../src/i18n/strings';

vi.mock('virtual:pwa-register/react', () => ({ useRegisterSW: () => ({ needRefresh: [false], updateServiceWorker: () => {} }) }));
globalThis.fetch = vi.fn(() => Promise.resolve(new Response('null', { status: 404 }))) as typeof fetch;

// Keys present: the sign-in forms are on. No Supabase call happens in these tests.
vi.stubEnv('VITE_SUPABASE_URL', 'https://example.supabase.co');
vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon');
const { routes } = await import('../src/App');
const { I18nProvider } = await import('../src/i18n');

const renderAt = (path: string, lang: 'fr' | 'en' = 'en') =>
  render(
    <I18nProvider lang={lang}>
      <RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />
    </I18nProvider>,
  );

beforeAll(() => {
  // jsdom has no <dialog> methods.
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.open = false;
    this.dispatchEvent(new Event('close'));
  };
});
afterEach(cleanup);
afterAll(() => vi.unstubAllEnvs());

describe('sign-in page', () => {
  it('offers Google, email and password, and a way to continue as a guest', () => {
    renderAt('/auth');
    expect(screen.getByRole('heading', { level: 1, name: 'Sign in' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Continue with Google' })).toBeTruthy();
    expect(screen.getByLabelText('Email address')).toBeTruthy();
    expect(screen.getByLabelText('Password')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Continue as a guest' })).toBeTruthy();
  });

  it('switches to sign-up and checks the password length before sending anything', () => {
    renderAt('/auth');
    fireEvent.click(screen.getByRole('button', { name: 'Create an account' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Create an account' })).toBeTruthy();
    expect(screen.getByLabelText('First name or nickname')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'a@b.co' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'short' } });
    fireEvent.submit(screen.getByRole('button', { name: 'Create my account' }).closest('form')!);
    expect(screen.getByRole('alert').textContent).toBe(STRINGS.en['auth.err.short']);
  });

  it('opens on the reset form from ?mode=reset, in French', () => {
    renderAt('/auth?mode=reset', 'fr');
    expect(screen.getByRole('heading', { level: 1, name: 'Mot de passe oublié' })).toBeTruthy();
    expect(screen.queryByLabelText('Mot de passe')).toBeNull();
  });

  it('shows and hides the password', () => {
    renderAt('/auth');
    const input = screen.getByLabelText('Password') as HTMLInputElement;
    expect(input.type).toBe('password');
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input.type).toBe('text');
  });
});

describe('sign-in dialog', () => {
  it('opens from the guest avatar and closes on Continue as a guest', () => {
    const { container } = renderAt('/');
    fireEvent.click(screen.getByRole('button', { name: 'Sign in or continue as a guest' }));
    const dialog = container.querySelector('dialog.auth-sheet') as HTMLDialogElement;
    expect(dialog.open).toBe(true);
    expect(screen.getByRole('heading', { level: 2, name: 'Sign in' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Continue as a guest' }));
    expect(dialog.open).toBe(false);
  });
});

describe('copy', () => {
  it('has no em or en dashes in any account string, in either language', () => {
    for (const lang of ['fr', 'en'] as const)
      for (const [k, v] of Object.entries(STRINGS[lang]))
        if (/^(auth|account|profile|progress\.account)\./.test(k)) expect(v, k).not.toMatch(/[–—]/);
  });
});
