import type { Lang } from '../types';
import { storage } from '../lib/storage';

/**
 * Verse translations shown under each āyah, in the interface language. The first edition of each
 * language is the default; learners can pick another in the reader's Display panel when a
 * language has more than one (saved in `iqraharf.translationEdition.<lang>`).
 *
 * To add or swap an edition: add it to scripts/extract-translations.mjs, run
 * `npm run quran:translations`, add an entry here and update docs/LICENSES.md.
 *
 * `commercial` records what the licence allows today:
 * - "yes": public domain or licensed for commercial use (see `licence`).
 * - "permission-needed": fine on the free site, but written permission from the rights holder is
 *   needed before any commercial use. See docs/LICENSES.md.
 */
export type Translation = {
  /** Folder under public/data/translations/. */
  edition: string;
  /** Name of the translator or translation, as credited under the text and on the About page. */
  name: string;
  /** Year of the translation, shown on the About page. */
  year: number;
  /** Where the text was taken from. */
  source: string;
  commercial: 'yes' | 'permission-needed';
  /** One-line licence status, as shown on the About page. */
  licence: { fr: string; en: string };
};

export const TRANSLATIONS: Record<Lang, Translation[]> = {
  en: [
    {
      edition: 'en-sahih',
      name: 'Saheeh International',
      year: 1997,
      source: 'tanzil.net/trans/en.sahih',
      commercial: 'permission-needed',
      licence: {
        fr: "sous droit d'auteur ; utilisation non commerciale seulement, sans autorisation écrite de l'éditeur",
        en: "under copyright; non-commercial use only without the publisher's written permission",
      },
    },
    {
      edition: 'en-pickthall',
      name: 'Marmaduke Pickthall',
      year: 1930,
      source: 'tanzil.net/trans/en.pickthall (via fawazahmed0/quran-api)',
      commercial: 'yes',
      licence: {
        fr: 'domaine public (publiée en 1930, traducteur mort en 1936)',
        en: 'public domain (published 1930, translator died 1936)',
      },
    },
  ],
  fr: [
    {
      edition: 'fr-hamidullah',
      name: 'Muhammad Hamidullah',
      year: 1959,
      source: 'tanzil.net/trans/fr.hamidullah',
      commercial: 'permission-needed',
      licence: {
        fr: "sous droit d'auteur jusqu'en 2072 ; utilisation non commerciale seulement, sans autorisation écrite",
        en: 'under copyright until 2072; non-commercial use only without written permission',
      },
    },
  ],
};

const KEY = (lang: Lang) => `translationEdition.${lang}`;

/** The edition the learner reads in this language. */
export function translationFor(lang: Lang): Translation {
  const saved = storage.get(KEY(lang));
  return TRANSLATIONS[lang].find((t) => t.edition === saved) ?? TRANSLATIONS[lang][0];
}

export function chooseTranslation(lang: Lang, edition: string) {
  storage.set(KEY(lang), edition);
}
