import { describe, expect, it, vi } from 'vitest';
import { mergeProgress, sameProgress, type Progress } from '../src/lib/progress';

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
});

describe('cloud sync', () => {
  it('is off when no keys are configured', async () => {
    const { syncConfigured } = await import('../src/lib/sync');
    expect(syncConfigured).toBe(false);
  });

  it('merges the cloud copy on sign-in and uploads the result', async () => {
    vi.resetModules();
    vi.stubEnv('VITE_SUPABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon');
    const remote = p({ cloudOnly: { completed: true, best: 100, attempts: 1, last: '2026-01-05' } }, ['2026-01-05']);
    const upserts: unknown[] = [];
    const session = { user: { id: 'u1', email: 'learner@example.com' } };
    vi.doMock('@supabase/supabase-js', () => ({
      createClient: () => ({
        auth: {
          onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
          getSession: async () => ({ data: { session } }),
          signInWithOtp: async () => ({ error: null }),
          signOut: async () => ({ error: null }),
        },
        from: () => ({
          select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { data: remote }, error: null }) }) }),
          upsert: async (row: unknown) => {
            upserts.push(row);
            return { error: null };
          },
        }),
      }),
    }));
    localStorage.setItem('sb-example-auth-token', '{}');
    const { progressStore } = await import('../src/lib/progress');
    progressStore.reset();
    progressStore.recordQuiz('localOnly', 80);
    const sync = await import('../src/lib/sync');
    await sync.initSync();
    const now = progressStore.get();
    expect(Object.keys(now.lessons).sort()).toEqual(['cloudOnly', 'localOnly']);
    expect(upserts).toHaveLength(1);
    expect((upserts[0] as { user_id: string }).user_id).toBe('u1');
    vi.unstubAllEnvs();
  });
});
