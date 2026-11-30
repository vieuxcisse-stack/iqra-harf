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
| Lessons, exercises, translations, design | Ours (original work) | Yes. |

`npm ls --omit=dev` lists the runtime dependencies. Re-check this table whenever one is added.
