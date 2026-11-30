# Content policy

## Originality

All lessons, explanations, examples and exercises are written specifically for Iqra Harf. Do not copy or adapt text, tables, drills, ordering, illustrations or exercises from any existing Qur'an-reading method, book or course. General facts of Arabic and tajwīd (the letters, their points of articulation, the rules and their conditions) are common knowledge; how they are explained here must be our own.

## Qur'anic text

- Source: the Madinah muṣḥaf of the King Fahd Glorious Qur'an Printing Complex, riwāya of Ḥafṣ ʿan ʿĀṣim, as distributed by QuranEnc through the `quran-json` npm package. Extracted with `npm run quran:extract` into `public/data/quran/`.
- The text is reproduced without change, with attribution on the About page.
- Every example with a `ref` must appear verbatim in that verse. `tests/content.test.ts` checks this. Note the mark order used by the source: shadda comes before the vowel (`بِّ` is ب + shadda + kasra), and madda is written as alif + U+0653, not `آ`.
- The Arabic font is Scheherazade New (SIL Open Font License), chosen because it covers every mark used in this text, including U+065E.
- Before launch, the KFGQPC's terms for the text should be confirmed directly, or the text obtained from the Complex itself.

## Review

The lessons were written carefully against standard tajwīd rules for Ḥafṣ via ash-Shāṭibiyya, but they **must be reviewed by a qualified teacher with an ijāza** before public launch. Points worth a specific look: transliterations, the rāʾ exceptions note, madd durations, and the French and English wording.

### Tajwīd rules cards (`src/content/tajwidRules.ts`)

The 26 cards on `/tajwid` follow Ḥafṣ ʿan ʿĀṣim by way of ash-Shāṭibiyya. Every Arabic example is copied verbatim from `public/data/quran` and `tests/tajwid-rules.test.ts` checks that it is found in the verse its "See in surah" link opens. They need the same review by a teacher with an ijāza before launch. Points worth a specific look: the seven alifs note (سَلَٰسِلَاْ and the two قَوَارِيرَاْ), the sakt places, the ṣila exceptions (39:7, 25:69), the description of the marks in 11:41, 41:44 and 12:11 against a printed Madinah muṣḥaf, the stop-sign wording (including لا, which this muṣḥaf text does not print), and the transliterations.

## Bilingual text

Every user-facing string exists in French and English (`t(fr, en)` in content, `src/i18n/strings.ts` for the interface). The tests fail if either is empty.
