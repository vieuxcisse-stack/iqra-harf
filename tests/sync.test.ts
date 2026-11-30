import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mergeProgress, sameProgress, type Progress } from '../src/lib/progress';
import { mergeBookmark, mergeGoals, mergeLww, mergePrefs, mergeProfile, mergeReview, reconcile, sameJson } from '../src/lib/merge';
import { initials, parseGoals, parseLww, trimLog, type Goals, type LwwMap } from '../src/lib/userdata';
import type { ReviewState } from '../src/lib/review';

const p = (lessons: Progress['lessons'], days: string[] = [], updatedAt = '2026-01-01T00:00:00Z'): Progress => ({ version: 1, lessons, days, updatedAt });

describe('mergeProgress', () => {
  it('keeps the best of both copies', () => {
    const device = p({ a: { completed: false, best: 60, attempts: 2, last: '2026-01-02' }, b: { completed: true, best: 90, attempts: 1, last: '2026-01-01' } }, ['2026-01-01', '2026-01-02']);
    const cloud = p({ a: { completed: true, best: 80, attempts: 1, last: '2026-01-01' }, c: { completed: true, best: 100, attempts: 1, last: '2026-01-03' } }, ['2026-01-03']);
    const m = mergeProgress(device, cloud);
    expect(m.lessons.a).toEqual({ completed: true, best: 80, attempts: 2, last: '2026-01-02' });
    expect(Object.keys(m.lessons).sort()).toEqual(['a', 'b', 'c']);
    expect(m.days).toEqual(['2026-01-01', '2026-01-02', '2026-01-03']);
  });
  it('is symmetric on learning data', () => {
    const x = p({ a: { completed: false, best: 10, attempts: 1, last: '1' } }, ['2026-01-01']);
    const y = p({ a: { completed: true, best: 5, attempts: 3, last: '2' } }, ['2026-01-02']);
    expect(sameProgress(mergeProgress(x, y), mergeProgress(y, x))).toBe(true);
  });
  it('never un-completes a lesson', () => {
    const done = p({ a: { completed: true, best: 90, attempts: 1, last: '1' } });
    const fresh = p({ a: { completed: false, best: 0, attempts: 0, last: '' } });
    expect(mergeProgress(fresh, done).lessons.a.completed).toBe(true);
  });
});

describe('mergeReview', () => {
  const r = (items: ReviewState['items']): ReviewState => ({ version: 1, items });
  it('keeps the higher box with its due date, and the higher miss count', () => {
    const a = r({ 'letter:ba': { box: 2, due: '2026-02-10', misses: 1 } });
    const b = r({ 'letter:ba': { box: 0, due: '2026-02-01', misses: 3 } });
    expect(mergeReview(a, b).items['letter:ba']).toEqual({ box: 2, due: '2026-02-10', misses: 3 });
    expect(mergeReview(b, a).items['letter:ba']).toEqual({ box: 2, due: '2026-02-10', misses: 3 });
  });
  it('keeps the later due date on the same box', () => {
    const a = r({ k: { box: 1, due: '2026-02-01', misses: 1 } });
    const b = r({ k: { box: 1, due: '2026-02-03', misses: 1 } });
    expect(mergeReview(a, b).items.k.due).toBe('2026-02-03');
  });
  it('keeps items found in only one copy', () => {
    const m = mergeReview(r({ a: { box: 0, due: '2026-01-01', misses: 1 } }), r({ b: { box: 1, due: '2026-01-02', misses: 2 } }));
    expect(Object.keys(m.items).sort()).toEqual(['a', 'b']);
  });
});

describe('mergeBookmark and mergePrefs', () => {
  it('keeps the most recent listening position', () => {
    const older = { bookmark: { surah: 2, ayah: 10, mode: 'surah' as const, at: 100 }, at: 100 };
    const newer = { bookmark: { surah: 36, ayah: 5, mode: 'quran' as const, at: 200 }, at: 200 };
    expect(mergeBookmark(older, newer)).toBe(newer);
    expect(mergeBookmark(newer, older)).toBe(newer);
  });
  it('lets a more recent "cleared" win over an older bookmark', () => {
    const b = { bookmark: { surah: 2, ayah: 10, mode: 'surah' as const, at: 100 }, at: 100 };
    const cleared = { bookmark: null, at: 300 };
    expect(mergeBookmark(b, cleared).bookmark).toBeNull();
  });
  it('takes the settings changed last, as a whole', () => {
    const here = { values: { theme: 'night', qsize: '3' }, at: 50 };
    const there = { values: { theme: 'light', qsize: null }, at: 80 };
    expect(mergePrefs(here, there)).toBe(there);
    expect(mergePrefs(there, here)).toBe(there);
  });
  it('prefers a device that changed settings over one that never did', () => {
    const untouched = { values: { theme: null }, at: 0 };
    const set = { values: { theme: 'dark' }, at: 10 };
    expect(mergePrefs(untouched, set)).toBe(set);
  });
});

describe('mergeGoals', () => {
  const g = (daily: number, at: number, log: Goals['log']): Goals => ({ version: 1, daily, at, log });
  it('keeps the newest goal and the highest count per day', () => {
    const m = mergeGoals(g(10, 100, { '2026-01-01': 4, '2026-01-02': 1 }), g(20, 200, { '2026-01-01': 2, '2026-01-03': 7 }));
    expect(m.daily).toBe(20);
    expect(m.log).toEqual({ '2026-01-01': 4, '2026-01-02': 1, '2026-01-03': 7 });
  });
  it('keeps only the last 120 days', () => {
    const log: Record<string, number> = {};
    for (let i = 0; i < 200; i++) log[new Date(Date.UTC(2025, 0, 1 + i)).toISOString().slice(0, 10)] = 1;
    expect(Object.keys(trimLog(log))).toHaveLength(120);
  });
  it('ignores bad data', () => {
    expect(parseGoals({ version: 1, daily: -4, log: { nope: 3, '2026-01-01': 'x' } })).toEqual({ version: 1, daily: 0, at: 0, log: {} });
  });
});

describe('mergeLww (favourites, bookmarks, notes)', () => {
  const m = (items: LwwMap<string>['items']): LwwMap<string> => ({ version: 1, items });
  it('keeps the latest change per key, removals included', () => {
    const phone = m({ '2:255': { v: 'Ayat al-Kursi', at: 10 }, '36:1': { v: null, at: 50 } });
    const laptop = m({ '2:255': { v: null, at: 20 }, '36:1': { v: 'Yasin', at: 40 }, '1:1': { v: 'note', at: 5 } });
    const out = mergeLww(phone, laptop);
    expect(out.items['2:255']).toEqual({ v: null, at: 20 });
    expect(out.items['36:1']).toEqual({ v: null, at: 50 });
    expect(out.items['1:1']).toEqual({ v: 'note', at: 5 });
    expect(sameJson(mergeLww(laptop, phone), out)).toBe(true);
  });
  it('drops malformed entries', () => {
    const isText = (v: unknown): v is string => typeof v === 'string';
    expect(parseLww({ version: 1, items: { a: { v: 3, at: 1 }, b: { v: 'ok', at: 2 }, c: 'x' } }, isText).items).toEqual({ b: { v: 'ok', at: 2 } });
  });
});

describe('mergeProfile', () => {
  it('keeps a name over none, and the newest of two names', () => {
    const none = { version: 1 as const, name: '', at: 0 };
    const google = { version: 1 as const, name: 'Papa Cissé', at: 0 };
    const typed = { version: 1 as const, name: 'Papa', at: 99 };
    expect(mergeProfile(none, google)).toBe(google);
    expect(mergeProfile(google, none)).toBe(google);
    expect(mergeProfile(google, typed)).toBe(typed);
  });
});

describe('reconcile', () => {
  const d = { parse: (x: unknown) => (typeof x === 'number' ? x : null), merge: Math.max, same: (a: number, b: number) => a === b };
  it('uploads when the cloud has no copy', () => {
    expect(reconcile(3, undefined, d)).toEqual({ merged: 3, writeLocal: false, push: true });
  });
  it('writes locally when the cloud is ahead, and does not push back the same value', () => {
    expect(reconcile(3, 7, d)).toEqual({ merged: 7, writeLocal: true, push: false });
  });
  it('pushes when the device is ahead', () => {
    expect(reconcile(9, 7, d)).toEqual({ merged: 9, writeLocal: false, push: true });
  });
  it('does nothing when both agree', () => {
    expect(reconcile(5, 5, d)).toEqual({ merged: 5, writeLocal: false, push: false });
  });
  it('replaces an unreadable cloud copy with the device copy', () => {
    expect(reconcile(5, 'garbage', d)).toEqual({ merged: 5, writeLocal: false, push: true });
  });
});

describe('initials', () => {
  it.each([
    ['Papa Cissé', '', 'PC'],
    ['  amina  ', '', 'A'],
    ['Jean-Marc de la Fontaine', '', 'JF'],
    ['', 'vieux.cisse@example.com', 'VC'],
    ['', 'learner@example.com', 'L'],
    ['عائشة بنت أبي بكر', '', 'عب'],
    ['Élodie', '', 'É'],
    ['', '', ''],
  ])('%s / %s gives %s', (name, email, out) => {
    expect(initials(name, email)).toBe(out);
  });
});

/* ------------------------------------------------- the sync engine, end to end with a fake Supabase */

type Row = { user_id: string; kind: string; data: unknown };

function fakeSupabase(rows: Row[], opts: { failUpsert?: boolean } = {}) {
  const upserts: Row[][] = [];
  let authCb: ((event: string, s: unknown) => void) | null = null;
  const session = { user: { id: 'u1', email: 'learner@example.com', user_metadata: { full_name: 'Amina Diallo' }, app_metadata: { provider: 'google' } } };
  let current: unknown = session;
  const client = {
    auth: {
      onAuthStateChange: (cb: (event: string, s: unknown) => void) => {
        authCb = cb;
        return { data: { subscription: { unsubscribe() {} } } };
      },
      getSession: async () => ({ data: { session: current } }),
      signOut: async () => {
        current = null;
        return { error: null };
      },
    },
    from: () => ({
      select: () => ({
        eq: () => {
          const all = Promise.resolve({ data: rows.map((r) => ({ kind: r.kind, data: structuredClone(r.data) })), error: null });
          return Object.assign(all, {
            in: async (_col: string, kinds: string[]) => ({ data: rows.filter((r) => kinds.includes(r.kind)).map((r) => ({ kind: r.kind, data: structuredClone(r.data) })), error: null }),
          });
        },
      }),
      upsert: async (rs: Row[]) => {
        if (opts.failUpsert) return { error: { message: 'boom' } };
        upserts.push(structuredClone(rs));
        for (const r of rs) {
          const i = rows.findIndex((x) => x.kind === r.kind);
          if (i >= 0) rows[i] = structuredClone(r);
          else rows.push(structuredClone(r));
        }
        return { error: null };
      },
      delete: () => ({
        eq: async () => {
          rows.length = 0;
          return { error: null };
        },
      }),
    }),
  };
  return { client, upserts, rows, fire: (event: string, s: unknown) => authCb?.(event, s) };
}

async function boot(fake: ReturnType<typeof fakeSupabase>) {
  vi.resetModules();
  vi.stubEnv('VITE_SUPABASE_URL', 'https://example.supabase.co');
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon');
  vi.doMock('@supabase/supabase-js', () => ({ createClient: () => fake.client }));
  localStorage.setItem('sb-example-auth-token', '{}');
  const progress = await import('../src/lib/progress');
  const review = await import('../src/lib/review');
  const userdata = await import('../src/lib/userdata');
  const storage = (await import('../src/lib/storage')).storage;
  const sync = await import('../src/lib/sync');
  return { ...progress, ...review, ...userdata, storage, sync };
}

const settle = async () => {
  for (let i = 0; i < 5; i++) await new Promise((r) => setTimeout(r, 0));
};

describe('cloud sync', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.doUnmock('@supabase/supabase-js');
    vi.useRealTimers();
  });

  it('is off, and the app guest-only, when no keys are configured', async () => {
    vi.resetModules();
    const { syncConfigured, getAccount, initSync } = await import('../src/lib/sync');
    expect(syncConfigured).toBe(false);
    await initSync();
    expect(getAccount()).toMatchObject({ configured: false, ready: true, user: null });
  });

  it('merges every kind on sign-in, without losing guest work, and uploads the result', async () => {
    const cloudProgress = p({ cloudOnly: { completed: true, best: 100, attempts: 1, last: '2026-01-05' } }, ['2026-01-05']);
    const fake = fakeSupabase([
      { user_id: 'u1', kind: 'progress', data: cloudProgress },
      { user_id: 'u1', kind: 'review', data: { version: 1, items: { 'letter:ta': { box: 3, due: '2026-03-01', misses: 1 } } } },
      { user_id: 'u1', kind: 'prefs', data: { values: { theme: 'night', qsize: '3' }, at: 1 } },
      { user_id: 'u1', kind: 'favourites', data: { version: 1, items: { '1:1': { v: true, at: 5 } } } },
    ]);
    // Guest work on this device, before signing in.
    localStorage.setItem('iqraharf.progress.v1', JSON.stringify(p({ localOnly: { completed: true, best: 80, attempts: 1, last: '2026-01-06' } }, ['2026-01-06'])));
    localStorage.setItem('iqraharf.review.v1', JSON.stringify({ version: 1, items: { 'letter:ba': { box: 0, due: '2026-01-06', misses: 2 } } }));
    localStorage.setItem('iqraharf.recitation.v1', JSON.stringify({ surah: 18, ayah: 4, mode: 'surah', at: 1000 }));
    const m = await boot(fake);
    await m.sync.initSync();
    await settle();

    expect(Object.keys(m.progressStore.get().lessons).sort()).toEqual(['cloudOnly', 'localOnly']);
    expect(Object.keys(m.reviewStore.get().items).sort()).toEqual(['letter:ba', 'letter:ta']);
    // Settings never changed on this device, so the cloud's win and are applied.
    expect(m.storage.get('theme')).toBe('night');
    expect(document.documentElement.dataset.theme).toBe('night');
    expect(m.favouritesStore.value('1:1')).toBe(true);
    // The name from Google fills the empty profile.
    expect(m.profileStore.get().name).toBe('Amina Diallo');
    expect(m.sync.getAccount()).toMatchObject({ sync: 'synced', user: { email: 'learner@example.com', provider: 'google' } });

    const kinds = fake.upserts.flat().map((r) => r.kind).sort();
    // Progress and review changed on both sides; the bookmark and profile were new to the cloud.
    expect(kinds).toEqual(expect.arrayContaining(['progress', 'review', 'recitation', 'profile']));
    expect(kinds).not.toContain('prefs');
    expect(kinds).not.toContain('favourites');
    expect(fake.upserts.flat().every((r) => r.user_id === 'u1')).toBe(true);
    const cloud = fake.rows.find((r) => r.kind === 'progress')!.data as Progress;
    expect(Object.keys(cloud.lessons).sort()).toEqual(['cloudOnly', 'localOnly']);
  });

  it('uploads a local change a moment later, merged with the cloud', async () => {
    const fake = fakeSupabase([]);
    const m = await boot(fake);
    await m.sync.initSync();
    await settle();
    vi.useFakeTimers();
    fake.upserts.length = 0;
    m.progressStore.recordQuiz('lesson-1', 90);
    m.goalsStore.setDaily(10);
    await vi.advanceTimersByTimeAsync(3000);
    vi.useRealTimers();
    await settle();
    const kinds = fake.upserts.flat().map((r) => r.kind).sort();
    expect(kinds).toEqual(['goals', 'progress']);
    expect((fake.rows.find((r) => r.kind === 'goals')!.data as Goals).daily).toBe(10);
  });

  it('keeps changes made offline and sends them when the device is back online', async () => {
    const fake = fakeSupabase([]);
    const m = await boot(fake);
    await m.sync.initSync();
    await settle();
    fake.upserts.length = 0;
    const onLine = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    vi.useFakeTimers();
    m.notesStore.write('2:255', 'Learn this by heart');
    await vi.advanceTimersByTimeAsync(3000);
    expect(m.sync.getAccount().sync).toBe('offline');
    expect(fake.upserts).toHaveLength(0);
    // Still on the device the whole time.
    expect(m.notesStore.value('2:255')).toBe('Learn this by heart');
    onLine.mockReturnValue(true);
    vi.useRealTimers();
    window.dispatchEvent(new Event('online'));
    await settle();
    expect(fake.upserts.flat().map((r) => r.kind)).toContain('notes');
    expect(m.sync.getAccount().sync).toBe('synced');
    onLine.mockRestore();
  });

  it('reports a failed upload and keeps the data on the device', async () => {
    const fake = fakeSupabase([], { failUpsert: true });
    localStorage.setItem('iqraharf.progress.v1', JSON.stringify(p({ a: { completed: true, best: 100, attempts: 1, last: '1' } })));
    const m = await boot(fake);
    await m.sync.initSync();
    await settle();
    expect(m.sync.getAccount()).toMatchObject({ sync: 'error', error: 'boom' });
    expect(m.progressStore.get().lessons.a.completed).toBe(true);
  });

  it('signs out to guest mode with everything still on the device', async () => {
    const fake = fakeSupabase([{ user_id: 'u1', kind: 'progress', data: p({ x: { completed: true, best: 70, attempts: 1, last: '1' } }) }]);
    const m = await boot(fake);
    await m.sync.initSync();
    await settle();
    await m.sync.signOut();
    expect(m.sync.getAccount().user).toBeNull();
    expect(m.progressStore.get().lessons.x.completed).toBe(true);
  });

  it('does not count its own writes as new changes', async () => {
    const fake = fakeSupabase([{ user_id: 'u1', kind: 'goals', data: { version: 1, daily: 20, at: 5, log: {} } }]);
    const m = await boot(fake);
    await m.sync.initSync();
    await settle();
    const before = fake.upserts.flat().filter((r) => r.kind === 'goals').length;
    await new Promise((r) => setTimeout(r, 2700));
    expect(fake.upserts.flat().filter((r) => r.kind === 'goals').length).toBe(before);
    expect(m.goalsStore.get().daily).toBe(20);
  });
});

describe('auth errors', () => {
  it('maps Supabase errors to messages the learner can act on', async () => {
    const { authErrorCode } = await import('../src/lib/sync');
    expect(authErrorCode({ code: 'invalid_credentials', message: 'Invalid login credentials' })).toBe('credentials');
    expect(authErrorCode({ code: 'user_already_exists' })).toBe('exists');
    expect(authErrorCode({ code: 'weak_password' })).toBe('weak');
    expect(authErrorCode({ code: 'email_not_confirmed' })).toBe('unconfirmed');
    expect(authErrorCode({ code: 'over_email_send_rate_limit', status: 429 })).toBe('rate');
    expect(authErrorCode({ name: 'AuthRetryableFetchError', message: 'Failed to fetch' })).toBe('offline');
    expect(authErrorCode(new Error('something else'))).toBe('unknown');
  });
});
