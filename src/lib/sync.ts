/**
 * Optional accounts and cloud sync, using Supabase (Auth + one table, `user_data`).
 *
 * Nothing here is required: without VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY at build time
 * (local dev, CI, a fork) the app stays guest-only and this module does nothing. The Supabase
 * client is loaded only once a learner signs in, or has signed in before.
 *
 * Sign-in: email and password (with reset by email), Google, or an emailed sign-in link.
 *
 * Sync (offline first): localStorage stays the source of truth and the app never waits for the
 * network. On sign-in, every kind of data (see domains.ts) is pulled, merged with this device's
 * copy (merge.ts: nothing learned is lost), written back on both sides. After that, each local
 * change is merged and uploaded a moment later, and everything is synced again when the device
 * comes back online or the app comes back to the foreground.
 */
import { useSyncExternalStore } from 'react';
import type { AuthChangeEvent, Session, SupabaseClient } from '@supabase/supabase-js';
import { DOMAINS, KINDS, applyingRemote, isApplyingRemote, kindsForKey, type Kind } from './domains';
import { reconcile } from './merge';
import { storage } from './storage';
import { profileStore } from './userdata';

const URL_ = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const syncConfigured = Boolean(URL_ && KEY);
const TABLE = 'user_data';
const PUSH_DELAY = 2500;
const FOREGROUND_GAP = 60_000;

export type AccountUser = { id: string; email: string; provider: string; metaName: string };
export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'offline' | 'error';

export type AccountState = {
  configured: boolean;
  /** False until a saved session has been looked for. */
  ready: boolean;
  user: AccountUser | null;
  /** The learner arrived from a password-reset email and must choose a new password. */
  recovery: boolean;
  sync: SyncStatus;
  /** ISO time of the last successful sync. */
  lastSync: string | null;
  error: string | null;
};

let state: AccountState = {
  configured: syncConfigured,
  ready: !syncConfigured,
  user: null,
  recovery: false,
  sync: 'idle',
  lastSync: null,
  error: null,
};
const listeners = new Set<() => void>();
const patch = (p: Partial<AccountState>) => {
  state = { ...state, ...p };
  listeners.forEach((l) => l());
};

let client: SupabaseClient | null = null;
let session: Session | null = null;

async function getClient(): Promise<SupabaseClient> {
  if (client) return client;
  const { createClient } = await import('@supabase/supabase-js');
  client = createClient(URL_!, KEY!, { auth: { persistSession: true, detectSessionInUrl: true, flowType: 'pkce' } });
  return client;
}

const online = () => typeof navigator === 'undefined' || navigator.onLine !== false;

/* ------------------------------------------------------------------ sync */

const dirty = new Set<Kind>();
let timer: ReturnType<typeof setTimeout> | null = null;
let running: Promise<void> | null = null;
let again = false;

storage.subscribe((key) => {
  if (isApplyingRemote()) return;
  const kinds = kindsForKey(key);
  if (!kinds.length) return;
  kinds.forEach((k) => dirty.add(k));
  if (session) schedule();
});

function schedule(delay = PUSH_DELAY) {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = null;
    void runSync([...dirty]);
  }, delay);
}

/** Pulls, merges and pushes the given kinds (all of them by default). */
async function runSync(kinds: readonly Kind[] = KINDS): Promise<void> {
  if (!session || !client || !kinds.length) return;
  if (running) {
    kinds.forEach((k) => dirty.add(k));
    again = true;
    return running;
  }
  if (!online()) {
    kinds.forEach((k) => dirty.add(k));
    return patch({ sync: 'offline' });
  }
  const c = client;
  const userId = session.user.id;
  const list = DOMAINS.filter((d) => kinds.includes(d.kind));
  list.forEach((d) => dirty.delete(d.kind));
  patch({ sync: 'syncing', error: null });
  running = (async () => {
    try {
      const query = c.from(TABLE).select('kind, data').eq('user_id', userId);
      const { data, error } = list.length === KINDS.length ? await query : await query.in('kind', list.map((d) => d.kind));
      if (error) throw error;
      const remote = new Map<string, unknown>((data ?? []).map((r: { kind: string; data: unknown }) => [r.kind, r.data]));
      const rows: { user_id: string; kind: Kind; data: unknown }[] = [];
      for (const d of list) {
        const r = reconcile(d.read(), remote.get(d.kind), d);
        if (r.writeLocal) applyingRemote(() => d.write(r.merged));
        if (r.push) rows.push({ user_id: userId, kind: d.kind, data: d.read() });
      }
      if (rows.length) {
        const { error: e } = await c.from(TABLE).upsert(rows, { onConflict: 'user_id,kind' });
        if (e) throw e;
      }
      patch({ sync: 'synced', lastSync: new Date().toISOString(), error: null });
    } catch (e) {
      list.forEach((d) => dirty.add(d.kind));
      if (!online()) patch({ sync: 'offline' });
      else patch({ sync: 'error', error: e instanceof Error ? e.message : String((e as { message?: string })?.message ?? e) });
    } finally {
      running = null;
      if (again) {
        again = false;
        schedule(0);
      }
    }
  })();
  return running;
}

let wired = false;
function wireEvents() {
  if (wired || typeof window === 'undefined') return;
  wired = true;
  window.addEventListener('online', () => void runSync());
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || !session) return;
    const last = state.lastSync ? Date.parse(state.lastSync) : 0;
    if (Date.now() - last > FOREGROUND_GAP) void runSync();
  });
}

/* ------------------------------------------------------------------ auth */

function toUser(s: Session): AccountUser {
  const u = s.user;
  const meta = (u.user_metadata ?? {}) as Record<string, unknown>;
  const metaName = String(meta.display_name ?? meta.full_name ?? meta.name ?? '').trim();
  return { id: u.id, email: u.email ?? '', provider: String(u.app_metadata?.provider ?? 'email'), metaName };
}

function onSession(event: AuthChangeEvent | 'INITIAL', s: Session | null) {
  if (event === 'PASSWORD_RECOVERY') patch({ recovery: true });
  const before = session?.user.id;
  session = s;
  if (!s) {
    if (timer) clearTimeout(timer);
    return patch({ user: null, sync: 'idle', lastSync: null, error: null, ready: true });
  }
  const user = toUser(s);
  patch({ user, ready: true });
  if (before === s.user.id) return;
  // A name given at sign-up or by Google, until the learner types their own. The cloud copy
  // (if any) wins over it, because it is stamped as never edited here.
  if (!profileStore.get().name && user.metaName) applyingRemote(() => profileStore.replace({ version: 1, name: user.metaName, at: 0 }));
  wireEvents();
  // Not inside the auth callback itself: Supabase calls made from there can deadlock.
  setTimeout(() => void runSync(), 0);
}

let connecting: Promise<SupabaseClient> | null = null;
function connect(): Promise<SupabaseClient> {
  if (connecting) return connecting;
  connecting = (async () => {
    const c = await getClient();
    c.auth.onAuthStateChange((event, s) => onSession(event, s));
    const { data } = await c.auth.getSession();
    if (data.session?.user.id !== session?.user.id || !state.ready) onSession('INITIAL', data.session);
    await running;
    return c;
  })();
  return connecting;
}

let started = false;
/** Call once at startup. Restores a saved session (or a sign-in redirect) and starts syncing. */
export async function initSync() {
  if (!syncConfigured || started) return;
  started = true;
  let hasSession = false;
  try {
    hasSession = Object.keys(localStorage).some((k) => k.startsWith('sb-'));
  } catch {
    /* storage blocked */
  }
  const returning = typeof location !== 'undefined' && /[?&#](code|access_token|error_description)=/.test(location.href);
  if (!hasSession && !returning) return patch({ ready: true });
  try {
    await connect();
  } catch (e) {
    patch({ ready: true, error: e instanceof Error ? e.message : String(e) });
  }
}

export type AuthErrorCode = 'credentials' | 'exists' | 'weak' | 'unconfirmed' | 'rate' | 'offline' | 'off' | 'unknown';
export type AuthResult = { ok: true; next: 'signed-in' | 'check-email' | 'redirect' } | { ok: false; error: AuthErrorCode };

/** Maps a Supabase Auth error to a short code the interface can explain in both languages. */
export function authErrorCode(e: unknown): AuthErrorCode {
  const err = (e ?? {}) as { code?: string; message?: string; name?: string; status?: number };
  const code = err.code ?? '';
  const msg = (err.message ?? '').toLowerCase();
  if (!online() || err.name === 'AuthRetryableFetchError' || msg.includes('failed to fetch') || msg.includes('network')) return 'offline';
  if (code === 'invalid_credentials' || msg.includes('invalid login')) return 'credentials';
  if (code === 'user_already_exists' || code === 'email_exists' || msg.includes('already registered')) return 'exists';
  if (code === 'weak_password' || msg.includes('password should')) return 'weak';
  if (code === 'email_not_confirmed' || msg.includes('not confirmed')) return 'unconfirmed';
  if (code.startsWith('over_') || err.status === 429) return 'rate';
  return 'unknown';
}

const fail = (e: unknown): AuthResult => ({ ok: false, error: authErrorCode(e) });
const origin = () => (typeof location !== 'undefined' ? location.origin : '');

export async function signInWithPassword(email: string, password: string): Promise<AuthResult> {
  if (!syncConfigured) return { ok: false, error: 'off' };
  try {
    const c = await connect();
    const { error } = await c.auth.signInWithPassword({ email, password });
    if (error) return fail(error);
    return { ok: true, next: 'signed-in' };
  } catch (e) {
    return fail(e);
  }
}

export async function signUpWithPassword(email: string, password: string, name: string): Promise<AuthResult> {
  if (!syncConfigured) return { ok: false, error: 'off' };
  try {
    const c = await connect();
    const display = name.trim();
    if (display) profileStore.setName(display);
    const { data, error } = await c.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${origin()}/auth`, data: display ? { display_name: display } : undefined },
    });
    if (error) return fail(error);
    // With email confirmation on, an address already in use comes back as a user with no identity.
    if (data.user && data.user.identities?.length === 0) return { ok: false, error: 'exists' };
    return { ok: true, next: data.session ? 'signed-in' : 'check-email' };
  } catch (e) {
    return fail(e);
  }
}

export async function signInWithGoogle(): Promise<AuthResult> {
  if (!syncConfigured) return { ok: false, error: 'off' };
  try {
    const c = await connect();
    const { error } = await c.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${origin()}/auth` } });
    if (error) return fail(error);
    return { ok: true, next: 'redirect' };
  } catch (e) {
    return fail(e);
  }
}

/** Emails a one-time sign-in link (no password). */
export async function sendMagicLink(email: string): Promise<AuthResult> {
  if (!syncConfigured) return { ok: false, error: 'off' };
  try {
    const c = await connect();
    const { error } = await c.auth.signInWithOtp({ email, options: { emailRedirectTo: `${origin()}/auth` } });
    if (error) return fail(error);
    return { ok: true, next: 'check-email' };
  } catch (e) {
    return fail(e);
  }
}

export async function sendPasswordReset(email: string): Promise<AuthResult> {
  if (!syncConfigured) return { ok: false, error: 'off' };
  try {
    const c = await connect();
    const { error } = await c.auth.resetPasswordForEmail(email, { redirectTo: `${origin()}/auth` });
    if (error) return fail(error);
    return { ok: true, next: 'check-email' };
  } catch (e) {
    return fail(e);
  }
}

/** Sets a new password after a reset link (or from the profile page). */
export async function updatePassword(password: string): Promise<AuthResult> {
  if (!client || !session) return { ok: false, error: 'unknown' };
  const { error } = await client.auth.updateUser({ password });
  if (error) return fail(error);
  patch({ recovery: false });
  return { ok: true, next: 'signed-in' };
}

/** Signs out on this device only. Progress stays here, so the learner carries on as a guest. */
export async function signOut() {
  if (!client) return;
  if (session && dirty.size) await runSync([...dirty]);
  await client.auth.signOut({ scope: 'local' });
  onSession('SIGNED_OUT', null);
}

/** Deletes this learner's cloud copy and signs out. Data on this device is kept. */
export async function deleteCloudCopy(): Promise<boolean> {
  if (!client || !session) return false;
  const { error } = await client.from(TABLE).delete().eq('user_id', session.user.id);
  if (error) {
    patch({ sync: 'error', error: error.message });
    return false;
  }
  await client.auth.signOut({ scope: 'local' });
  onSession('SIGNED_OUT', null);
  return true;
}

export function syncNow() {
  return runSync();
}

export function useAccount(): AccountState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => state,
  );
}

export const getAccount = () => state;

/* -------------------------------------------- where to go after sign-in */

const RETURN_KEY = 'iqraharf.auth.return';
/** Remembers the page to come back to after a sign-in that leaves the site (Google, email links). */
export function rememberReturn(path: string) {
  try {
    sessionStorage.setItem(RETURN_KEY, path);
  } catch {
    /* ignore */
  }
}
export function takeReturn(fallback = '/profile'): string {
  try {
    const p = sessionStorage.getItem(RETURN_KEY);
    sessionStorage.removeItem(RETURN_KEY);
    return p && p.startsWith('/') && !p.startsWith('//') && !p.startsWith('/auth') ? p : fallback;
  } catch {
    return fallback;
  }
}
