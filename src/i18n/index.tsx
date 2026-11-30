import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { L10n, Lang } from '../types';
import { STRINGS, type StringKey } from './strings';
import { storage } from '../lib/storage';

type I18n = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: StringKey, vars?: Record<string, string | number>) => string;
  /** Picks the current language from a bilingual text. */
  l: (text: L10n) => string;
};

const Ctx = createContext<I18n | null>(null);

export function initialLang(): Lang {
  const saved = storage.get('lang');
  if (saved === 'fr' || saved === 'en') return saved;
  const nav = typeof navigator !== 'undefined' ? navigator.language : 'fr';
  return nav.toLowerCase().startsWith('en') ? 'en' : 'fr';
}

/**
 * Fills {name} placeholders. {name:one|other} picks a word by the plural rules of the language,
 * e.g. '{n} {n:jour|jours}' gives "1 jour", "2 jours" (French treats 0 as singular, English does not).
 */
export function format(s: string, vars?: Record<string, string | number>, lang: Lang = 'fr'): string {
  if (!vars) return s;
  const rules = new Intl.PluralRules(lang);
  return s.replace(/\{(\w+)(?::([^|}]*)\|([^}]*))?\}/g, (m, k, one, other) => {
    if (!(k in vars)) return m;
    if (one === undefined) return String(vars[k]);
    return rules.select(Number(vars[k])) === 'one' ? one : other;
  });
}

export function I18nProvider({ children, lang: forced }: { children: ReactNode; lang?: Lang }) {
  const [lang, setLangState] = useState<Lang>(forced ?? initialLang);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    storage.set('lang', l);
    setLangState(l);
  }, []);

  const value = useMemo<I18n>(
    () => ({
      lang,
      setLang,
      t: (key, vars) => format(STRINGS[lang][key], vars, lang),
      l: (text) => text[lang],
    }),
    [lang, setLang],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n(): I18n {
  const v = useContext(Ctx);
  if (!v) throw new Error('useI18n must be used inside I18nProvider');
  return v;
}
