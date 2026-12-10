import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { whatsappUrl, excerpt, liveEntries, parseKey, parseReminder, reminderDue, searchNotes, shareSite, sortEntries, type Entry, type StudyRef } from '../src/lib/study';
import { goalsStore } from '../src/lib/userdata';
import { localDay } from '../src/lib/progress';
import { looksLikeBot, problems, sendSupport } from '../src/lib/support';
import { studyEn, studyFr } from '../src/i18n/study';

const e = (key: string, at: number): Entry<true> => ({ key, ref: parseKey(key)!, value: true, at });
const names: Record<number, string> = { 1: 'Al-Fatihah', 2: 'Al-Baqarah', 112: 'Al-Ikhlas', 36: 'Ya-Sin' };
const name = (r: StudyRef) => (r.type === 'verse' ? names[r.surah] : r.type === 'rule' ? 'Ikhfāʾ' : '');
const ruleN = (slug: string) => (slug === 'ikhfa' ? 8 : 1);

describe('entry keys', () => {
  it('reads verses, rule cards, surahs and lessons, and refuses the rest', () => {
    expect(parseKey('2:255')).toEqual({ type: 'verse', surah: 2, ayah: 255 });
    expect(parseKey('t:ikhfa')).toEqual({ type: 'rule', slug: 'ikhfa' });
    expect(parseKey('s:36')).toEqual({ type: 'surah', surah: 36 });
    expect(parseKey('l:letters-1')).toEqual({ type: 'lesson', id: 'letters-1' });
    expect(parseKey('115:1')).toBeNull();
    expect(parseKey('nope')).toBeNull();
  });
  it('leaves removed entries (tombstones) out', () => {
    const list = liveEntries({ version: 1, items: { '1:1': { v: true, at: 1 }, '1:2': { v: null, at: 2 } } });
    expect(list.map((x) => x.key)).toEqual(['1:1']);
  });
});

describe('favourites sort', () => {
  const list = [e('112:1', 100), e('2:255', 300), e('t:ikhfa', 400), e('1:5', 200), e('2:3', 50)];
  const keys = (s: Parameters<typeof sortEntries>[1]) => sortEntries(list, s, name, ruleN).map((x) => x.key);
  it('by date added, newest or oldest first', () => {
    expect(keys('newest')).toEqual(['t:ikhfa', '2:255', '1:5', '112:1', '2:3']);
    expect(keys('oldest')).toEqual(['2:3', '112:1', '1:5', '2:255', 't:ikhfa']);
  });
  it('alphabetically by surah or card name, verses of one surah in order', () => {
    expect(keys('name')).toEqual(['2:3', '2:255', '1:5', '112:1', 't:ikhfa']);
  });
  it('in muṣḥaf order: surah, then verse, rule cards after', () => {
    expect(keys('mushaf')).toEqual(['1:5', '2:3', '2:255', '112:1', 't:ikhfa']);
  });
});

describe('notes search and excerpts', () => {
  const notes: Entry<string>[] = [
    { key: '1:5', ref: parseKey('1:5')!, value: 'Revoir la ghunna', at: 1 },
    { key: '2:255', ref: parseKey('2:255')!, value: 'Āyat al-Kursī by heart', at: 2 },
  ];
  const label = (r: StudyRef) => (r.type === 'verse' ? `${names[r.surah]}, verse ${r.ayah}` : '');
  it('matches every word, ignoring case and accents, in the note or the verse label', () => {
    expect(searchNotes(notes, 'kursi', label).map((n) => n.key)).toEqual(['2:255']);
    expect(searchNotes(notes, 'GHUNNA fatihah', label).map((n) => n.key)).toEqual(['1:5']);
    expect(searchNotes(notes, 'baqarah heart', label).map((n) => n.key)).toEqual(['2:255']);
    expect(searchNotes(notes, 'missing', label)).toEqual([]);
    expect(searchNotes(notes, '  ', label)).toHaveLength(2);
  });
  it('cuts long verses by words, never inside one', () => {
    expect(excerpt('a b c', 5)).toBe('a b c');
    expect(excerpt('a b c d e f', 3)).toBe('a b c …');
  });
});

describe('daily target counting', () => {
  beforeEach(() => {
    localStorage.clear();
    goalsStore.reload();
  });
  it('counts a verse once a day whether it was read or heard', () => {
    const d = new Date(2026, 10, 30, 10);
    expect(goalsStore.countVerse('1:1', d)).toBe(true);
    expect(goalsStore.countVerse('1:1', d)).toBe(false);
    expect(goalsStore.countVerse('1:2', d)).toBe(true);
    expect(goalsStore.get().log[localDay(d)]).toBe(2);
    // A new day starts afresh.
    const next = new Date(2026, 11, 1, 9);
    expect(goalsStore.countVerse('1:1', next)).toBe(true);
    expect(goalsStore.get().log[localDay(next)]).toBe(1);
  });
});

describe('daily reminder', () => {
  const r = parseReminder({ on: true, time: '19:00' });
  const at = (h: number) => new Date(2026, 10, 30, h, 0);
  const day = '2026-11-30';
  it('reads bad input safely', () => {
    expect(parseReminder({ time: '25:99', on: 'yes' })).toEqual({ version: 1, on: false, time: '19:00', dismissed: '', notified: '' });
  });
  it('is due after the time, until the target is met or it is dismissed', () => {
    expect(reminderDue(r, 10, 4, day, at(18))).toBe(false);
    expect(reminderDue(r, 10, 4, day, at(20))).toBe(true);
    expect(reminderDue(r, 10, 10, day, at(20))).toBe(false);
    expect(reminderDue({ ...r, dismissed: day }, 10, 4, day, at(20))).toBe(false);
    expect(reminderDue({ ...r, on: false }, 10, 4, day, at(20))).toBe(false);
  });
  it('without a target, only reminds when nothing was read today', () => {
    expect(reminderDue(r, 0, 0, day, at(20))).toBe(true);
    expect(reminderDue(r, 0, 3, day, at(20))).toBe(false);
  });
});

describe('sharing', () => {
  const data = { title: 'Iqra Harf', text: 'x' };
  it('uses the system share sheet when there is one', async () => {
    const share = vi.fn(() => Promise.resolve());
    expect(await shareSite(data, { share } as unknown as Navigator)).toBe('shared');
    expect(share).toHaveBeenCalledWith({ ...data, url: 'https://iqraharf.wise2know.com' });
  });
  it('treats a closed share sheet as cancelled, not as an error', async () => {
    const share = vi.fn(() => Promise.reject(new DOMException('no', 'AbortError')));
    expect(await shareSite(data, { share } as unknown as Navigator)).toBe('cancelled');
  });
  it('copies the link where sharing is missing or refused', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    expect(await shareSite(data, { clipboard: { writeText } } as unknown as Navigator)).toBe('copied');
    expect(writeText).toHaveBeenCalledWith('https://iqraharf.wise2know.com');
    const share = vi.fn(() => Promise.reject(new DOMException('no', 'NotAllowedError')));
    expect(await shareSite(data, { share, clipboard: { writeText } } as unknown as Navigator)).toBe('copied');
  });
});

describe('sharing again after a first share (phones)', () => {
  it('falls back to copying when the phone says the previous share is still open', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    const share = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new DOMException('An earlier share has not yet completed.', 'InvalidStateError'));
    const nav = { share, clipboard: { writeText } } as unknown as Navigator;
    expect(await shareSite({ title: 'a', text: 'b' }, nav)).toBe('shared');
    expect(await shareSite({ title: 'a', text: 'b' }, nav)).toBe('copied');
  });
  it('builds a WhatsApp link with the message and the address', () => {
    expect(whatsappUrl('Salam', 'https://iqraharf.wise2know.com')).toBe('https://wa.me/?text=Salam%20https%3A%2F%2Fiqraharf.wise2know.com');
  });
});

describe('support form', () => {
  const msg = { name: 'A', email: 'a@b.co', subject: 'Q', message: 'Assalamu alaykum, a question.', lang: 'en' };
  it('asks for a valid email and a real message', () => {
    expect(problems(msg)).toEqual([]);
    expect(problems({ ...msg, email: 'nope', message: 'hi' })).toEqual(['email', 'message']);
  });
  it('spots bots by the honeypot or a too-fast send', () => {
    expect(looksLikeBot('', 0, 10_000)).toBe(false);
    expect(looksLikeBot('http://spam', 0, 10_000)).toBe(true);
    expect(looksLikeBot('', 9_000, 10_000)).toBe(true);
  });
  it('sends nothing without a configured endpoint', async () => {
    const fetchFn = vi.fn();
    expect(await sendSupport(msg, { fetchFn: fetchFn as unknown as typeof fetch })).toBe('not-configured');
    expect(fetchFn).not.toHaveBeenCalled();
  });
  it('posts the message to the endpoint once one is set', async () => {
    const fetchFn = vi.fn(() => Promise.resolve(new Response('{}', { status: 200 })));
    expect(await sendSupport(msg, { endpoint: '/api/support', fetchFn: fetchFn as unknown as typeof fetch })).toBe('sent');
    const [url, init] = fetchFn.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('/api/support');
    expect(JSON.parse(String(init.body))).toMatchObject({ email: 'a@b.co', replyTo: 'a@b.co', subject: '[Iqra Harf] Q' });
    const failing = vi.fn(() => Promise.resolve(new Response('', { status: 500 })));
    expect(await sendSupport(msg, { endpoint: '/x', fetchFn: failing as unknown as typeof fetch })).toBe('error');
  });
});

describe('copy and styles', () => {
  it('has no em-dash in any new string or page', () => {
    const files = ['src/pages/Support.tsx', 'src/pages/Terms.tsx', 'src/pages/Notebook.tsx', 'src/components/Engage.tsx', 'src/components/Study.tsx'];
    for (const s of [...Object.values(studyFr), ...Object.values(studyEn)]) expect(s).not.toContain('—');
    for (const f of files) expect(readFileSync(f, 'utf8'), f).not.toContain('—');
  });

  // Normalise line endings so the block lookups below also work on a Windows (CRLF) checkout.
  const css = readFileSync('src/styles.css', 'utf8').replace(/\r\n/g, '\n');
  it('closes every block in styles.css (an unclosed rule nests everything after it)', () => {
    const plain = css.replace(/\/\*[\s\S]*?\*\//g, '');
    let depth = 0;
    for (const ch of plain) {
      if (ch === '{') depth++;
      if (ch === '}') depth--;
      expect(depth).toBeGreaterThanOrEqual(0);
    }
    expect(depth).toBe(0);
  });

  const lum = (hex: string) => {
    const c = hex.match(/\w\w/g)!.map((x) => parseInt(x, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const ratio = (a: string, b: string) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
  it.each(['light', 'dark', 'night'])('keeps the Share card text readable in %s mode', (mode) => {
    const block =
      mode === 'light'
        ? css.slice(css.indexOf('--brand-bg:'))
        : mode === 'dark'
          ? css.slice(css.indexOf(":root[data-theme='dark'] {\n  --brand-bg"))
          : css.slice(css.indexOf(":root[data-theme='night'] {\n  --brand-bg"));
    const get = (name: string) => block.match(new RegExp(`--${name}: (#[0-9a-f]{6})`))![1];
    for (const bg of [get('brand-bg'), get('brand-bg-2')]) {
      expect(ratio(get('brand-ink'), bg)).toBeGreaterThanOrEqual(7);
      expect(ratio(get('brand-muted'), bg)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
