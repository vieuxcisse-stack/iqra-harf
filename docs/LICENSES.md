# Third-party licences and commercial use

The project may be used commercially, so every third-party piece must allow that.

| Part | Licence | Commercial use |
| --- | --- | --- |
| App code (React, React Router, Supabase client, Workbox and others) | MIT / 0BSD | Yes. |
| Fonts: Scheherazade New (SIL), Inter | SIL Open Font License 1.1 | Yes. The fonts can't be sold on their own. |
| Qur'an text (`public/data/quran/`) | The text is from the King Fahd Complex (KFGQPC), taken through the `quran-json` package. That package is CC BY-SA 4.0 and gets its text from QuranEnc. | **To confirm.** CC BY-SA allows commercial use with attribution, but the extracted data files would have to stay under CC BY-SA. The KFGQPC's own terms for the text should be confirmed in writing. Alternative: Tanzil's Uthmani text, which allows verbatim use with attribution. |
| Verse audio: al-Ḥudhayfī (KFGQPC production) | Pending. For now it plays from the EveryAyah mirror, by the owner's choice. | **To confirm** with the King Fahd Complex. The confirmation must cover commercial use and playing parts of a verse. |
| Verse audio: al-Muʿayqilī | Pending | **To confirm** separately, because these recordings aren't a KFGQPC production. |
| Letter and syllable audio (contracted reciter) | Your contract | The contract should assign or license the recordings for commercial use, in all media, with no time limit. |
| Verse translation, English: Saheeh International (`public/data/translations/en-sahih/`) | Copyright Saheeh International (Abul-Qasim Publishing House / Al-Muntada Al-Islami). Text taken from Tanzil through `quran-json`. Tanzil's terms: "for non-commercial purposes only. If used otherwise, you need to obtain necessary permission from the translator or the publisher." | **No, not without written permission.** Fine on the free, ad-free site. Before any commercial use, get written permission from the publisher, or swap the edition (see below). |
| Verse translation, French: Muhammad Hamidullah (`public/data/translations/fr-hamidullah/`) | Hamidullah died in 2002, so the translation is under copyright in France until 2072. The King Fahd Complex also publishes a revised edition (« Le Noble Coran »). Same Tanzil non-commercial terms as above. | **No, not without written permission.** Ask the rights holder, and ask the King Fahd Complex whether its revised edition can be licensed (the audio permission letter already goes to them). |
| Verse translation, English: Marmaduke Pickthall, 1930 (`public/data/translations/en-pickthall/`) | **Public domain.** First published 1930; Pickthall died in 1936. Public domain in the US since 1 January 2026 (published 1930, 95-year term) and in life + 70 countries since 2007 (Project Gutenberg #16955 also lists it as public domain in the USA). Text copied verbatim from fawazahmed0/quran-api (copy of tanzil.net `en.pickthall`), see `scripts/data/translations/README.md`. | **Yes.** No permission needed. Caveat: countries with longer terms (for example Mexico, life + 100) still protect it. Tanzil's non-commercial note covers its own compilation, not the 1930 text; to remove any doubt, re-source the text from the Project Gutenberg edition before a commercial launch. |
| Lessons, exercises, lesson translations, design | Ours (original work) | Yes. |

`npm ls --omit=dev` lists the runtime dependencies. Re-check this table whenever one is added.

## Verse translations: audit of 2026-11-30

The reader shows a verse translation under each āyah (Translation switch). Status of each text
the app ships, and of the alternatives checked:

| Translation | Status | Commercial use |
| --- | --- | --- |
| **Saheeh International** (EN, 1997), default English | Under copyright (Abul-Qasim Publishing House / Al-Muntada Al-Islami). Tanzil: non-commercial only. | Needs written permission. Kept, as asked: it is the most readable modern English. |
| **Marmaduke Pickthall** (EN, 1930), offered in the Display panel | Public domain (see table above). | **Yes.** Switch the English default to it (first entry in `TRANSLATIONS.en`) if no permission for Saheeh arrives before a commercial launch. The English is old-fashioned ("thee", "begetteth"). |
| **Muhammad Hamidullah** (FR, 1959), only French | Hamidullah died in 2002: under copyright in France until 2072. The King Fahd Complex publishes a revised edition (« Le Noble Coran »). Tanzil: non-commercial only. | Needs written permission. Kept: no commercial-safe French replacement was found. |
| Abdullah Yusuf Ali (EN, 1934), **not shipped** | Public domain where the term is life + 50 to 70 (he died in 1953). In the US, foreign works from 1934 had their copyright restored in 1996 (URAA) for 95 years from publication, so it is likely protected there until the end of 2029. The widely used 1989 Amana/IIIT revision is a separate, copyrighted text. | Not safe for a US audience before 2030. |
| French alternatives, **not shipped** | Rashid Maash and the Montada Islamic Foundation translation (QuranEnc): republishing allowed with conditions (no changes, credit QuranEnc, keep up to date, no inappropriate ads), commercial use not addressed. Shahnaz Saidi Benbetka (Goodword Books): copyrighted commercial edition. Kasimirski (1840) and Savary (1783) are public domain but dated orientalist translations, not suitable for a learning app. | None verified as commercial-safe. Best route: ask QuranEnc for written confirmation on Rashid Maash or Montada, or ask the King Fahd Complex about « Le Noble Coran » in the same letter as the audio. |

Each edition carries `commercial: 'yes' | 'permission-needed'` and a licence line in
`src/content/translations.ts`; the About page lists them all with that status.

To add or swap an edition: put the text in a JSON file shaped like `[["verse 1", ...], ...]`
(114 surahs, mushaf order) under `scripts/data/translations/`, add it to `EDITIONS` in
`scripts/extract-translations.mjs`, run `npm run quran:translations`, then add the entry in
`src/content/translations.ts` and update this file.
