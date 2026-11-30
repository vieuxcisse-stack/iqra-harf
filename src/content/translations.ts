import type { Lang } from '../types';

/**
 * The verse translation shown under each āyah, one per interface language.
 *
 * To swap one (for example once a licence is signed, or for a public-domain text), change the
 * entry here, add the edition to scripts/extract-translations.mjs, run
 * `npm run quran:translations`, and update docs/LICENSES.md. Nothing else needs to change.
 *
 * `commercial` records what the licence allows today. "permission-needed" means the text may be
 * shown on the free site, but written permission from the rights holder is needed before any
 * commercial use. See docs/LICENSES.md.
 */
export type Translation = {
  /** Folder under public/data/translations/. */
  edition: string;
  /** Name of the translator or translation, as credited under the text and on the About page. */
  name: string;
  /** Where the text was taken from. */
  source: string;
  commercial: 'yes' | 'permission-needed';
};

export const TRANSLATIONS: Record<Lang, Translation> = {
  en: {
    edition: 'en-sahih',
    name: 'Saheeh International',
    source: 'tanzil.net/trans/en.sahih',
    commercial: 'permission-needed',
  },
  fr: {
    edition: 'fr-hamidullah',
    name: 'Muhammad Hamidullah',
    source: 'tanzil.net/trans/fr.hamidullah',
    commercial: 'permission-needed',
  },
};
