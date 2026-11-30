import { useEffect, useState } from 'react';

export type SurahInfo = { n: number; ar: string; tr: string; fr: string; en: string; type: string; ayahs: number };

const cache = new Map<string, Promise<unknown>>();
function getJson<T>(url: string): Promise<T> {
  if (!cache.has(url)) {
    const p = fetch(url).then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json();
    });
    p.catch(() => cache.delete(url));
    cache.set(url, p);
  }
  return cache.get(url) as Promise<T>;
}

type State<T> = { data?: T; error?: boolean };

function useJson<T>(url: string | null): State<T> & { retry: () => void } {
  const [state, setState] = useState<State<T>>({});
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!url) return;
    let live = true;
    setState({});
    getJson<T>(url).then(
      (data) => live && setState({ data }),
      () => live && setState({ error: true }),
    );
    return () => {
      live = false;
    };
  }, [url, tick]);
  return { ...state, retry: () => setTick((x) => x + 1) };
}

/** One surah's verses, from the same cached file as the reader. */
export const loadSurah = (n: number) => getJson<string[]>(`/data/quran/${n}.json`);

export const useSurahIndex = () => useJson<SurahInfo[]>('/data/quran/index.json');
export const useSurah = (n: number | null) => useJson<string[]>(n ? `/data/quran/${n}.json` : null);
/** One surah of a verse translation (see src/content/translations.ts). Pass null to skip loading. */
export const useTranslation = (edition: string | null, n: number | null) =>
  useJson<string[]>(edition && n ? `/data/translations/${edition}/${n}.json` : null);

/** Surahs that open with the basmala as a separate line (all but al-Fātiḥa, where it is verse 1, and at-Tawba). */
export const showsBasmala = (n: number) => n !== 1 && n !== 9;

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
export const arabicNumber = (n: number) => String(n).replace(/\d/g, (d) => AR_DIGITS[Number(d)]);
