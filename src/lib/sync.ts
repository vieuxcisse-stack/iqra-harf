/**
 * Optional cloud backup of progress, using Supabase (email magic-link sign-in).
 *
 * It stays inactive until VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set at build time,
 * so the app works fully without it. The Supabase client is loaded only when needed.
 *
 * Model: one row per user in table `progress` (see supabase/migrations). On sign-in, the
 * cloud copy and this device's copy are merged with mergeProgress, then both are updated.
 * After that, every local change is uploaded a moment later.
 */
import { useSyncExternalStore } from 'react';
import type { SupabaseClient, Session } from '@supabase/supabase-js';
import { mergeProgress, parseProgress, progressStore, sameProgress, type Progress } from './progress';

const URL_ = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const syncConfigured = Boolean(URL_ && KEY);

export type SyncState =
  | { status: 'off' } // not configured on this build
  | { status: 'signed-out' }
  | { status: 'link-sent'; email: string }
  | { status: 'syncing'; email: string }
  | { status: 'synced'; email: string; at: string }
  | { status: 'error'; email?: string; message: string };

let state: SyncState = syncConfigured ? { status: 'signed-out' } : { status: 'off' };
const listeners = new Set<() => void>();
const set = (s: SyncState) => {
  state = s;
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

async function pull(c: SupabaseClient, userId: string): Promise<Progress | null> {
  const { data, error } = await c.from('progress').select('data').eq('user_id', userId).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  try {
    return parseProgress(data.data);
  } catch {
    return null;
  }
}

async function push(c: SupabaseClient, userId: string, p: Progress) {
  const { error } = await c.from('progress').upsert({ user_id: userId, data: p, updated_at: new Date().toISOString() });
  if (error) throw error;
}

async function fullSync() {
  if (!session || !client) return;
  const email = session.user.email ?? '';
  set({ status: 'syncing', email });
  try {
    const remote = await pull(client, session.user.id);
    const local = progressStore.get();
    const merged = remote ? mergeProgress(local, remote) : local;
    if (!sameProgress(merged, local)) progressStore.replace(merged);
    if (!remote || !sameProgress(merged, remote)) await push(client, session.user.id, progressStore.get());
    set({ status: 'synced', email, at: new Date().toISOString() });
  } catch (e) {
    set({ status: 'error', email, message: e instanceof Error ? e.message : String(e) });
  }
}

let timer: ReturnType<typeof setTimeout> | null = null;
function schedulePush() {
  if (!session || !client) return;
  if (timer) clearTimeout(timer);
  timer = setTimeout(async () => {
    if (!session || !client) return;
    const email = session.user.email ?? '';
    try {
      await push(client, session.user.id, progressStore.get());
      set({ status: 'synced', email, at: new Date().toISOString() });
    } catch (e) {
      set({ status: 'error', email, message: e instanceof Error ? e.message : String(e) });
    }
  }, 1500);
}

let started = false;
/** Call once at startup. Restores a saved session (or a magic-link return) and starts syncing. */
export async function initSync() {
  if (!syncConfigured || started) return;
  started = true;
  // Only load the client if there is a reason to: a saved session or a sign-in redirect.
  const hasSession = Object.keys(localStorage).some((k) => k.startsWith('sb-'));
  const returning = /[?&#](code|access_token)=/.test(location.href);
  if (!hasSession && !returning) return;
  await connect();
}

async function connect() {
  const c = await getClient();
  c.auth.onAuthStateChange((_event, s) => {
    const wasSignedIn = !!session;
    session = s;
    if (s && !wasSignedIn) void fullSync();
    if (!s) set({ status: 'signed-out' });
  });
  const { data } = await c.auth.getSession();
  session = data.session;
  if (session) await fullSync();
  progressStore.subscribe(schedulePush);
}

export async function sendMagicLink(email: string) {
  if (!syncConfigured) return;
  try {
    if (!client) await connect();
    const { error } = await client!.auth.signInWithOtp({ email, options: { emailRedirectTo: `${location.origin}/progres` } });
    if (error) throw error;
    set({ status: 'link-sent', email });
  } catch (e) {
    set({ status: 'error', email, message: e instanceof Error ? e.message : String(e) });
  }
}

export async function signOut() {
  if (!client) return;
  await client.auth.signOut();
  session = null;
  set({ status: 'signed-out' });
}

/** Deletes this learner's cloud copy and signs out. Progress on this device is kept. */
export async function deleteCloudCopy() {
  if (!client || !session) return;
  const { error } = await client.from('progress').delete().eq('user_id', session.user.id);
  if (error) {
    set({ status: 'error', email: session.user.email ?? '', message: error.message });
    return;
  }
  await signOut();
}

export async function syncNow() {
  await fullSync();
}

export function useSync(): SyncState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => state,
  );
}
