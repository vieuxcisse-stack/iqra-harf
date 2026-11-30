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
| Lessons, exercises, lesson translations, design | Ours (original work) | Yes. |

`npm ls --omit=dev` lists the runtime dependencies. Re-check this table whenever one is added.

## Verse translations: what needs permission, and how to swap

The reader shows a verse translation under each āyah (Translation switch). Both texts currently
shipped carry Tanzil's non-commercial condition, so they are flagged `commercial: 'permission-needed'`
in `src/content/translations.ts`. They are fine while the site is free and has no ads. Before any
commercial use, one of these has to happen for each language:

1. **Get written permission** from the rights holder for commercial use (Saheeh International's
   publisher for English; for French, the Hamidullah rights holder, or the King Fahd Complex for its
   revised « Le Noble Coran »), then set `commercial: 'yes'` and note the permission here.
2. **Swap the edition** for one whose licence allows commercial use. Options checked on 2026-11-30:
   - English: Marmaduke Pickthall, *The Meaning of the Glorious Koran* (1930). Pickthall died in
     1936, so it is in the public domain in the US (Project Gutenberg #16955 says so) and in
     life + 70 countries. The English is old-fashioned ("thee", "thou").
   - French: no modern public-domain translation of good quality was found. QuranEnc (Rowwad)
     translations allow republishing with conditions (no changes, credit QuranEnc, keep up to date,
     no inappropriate ads) but say nothing explicit about commercial use, so that would also need a
     written confirmation.

To swap: put the text in a JSON file shaped like `[["verse 1", ...], ...]` (114 surahs, mushaf order),
add it to `EDITIONS` in `scripts/extract-translations.mjs`, run `npm run quran:translations`, then
update the entry in `src/content/translations.ts` and this file. The reader, the credit line under
the reciter and the About page pick up the new name automatically.
