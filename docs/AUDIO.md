# Audio

The app plays clips listed in `public/audio/manifest.json`. A clip whose status is not `ready` shows a greyed-out button, so the site works before any audio exists.

## Sources

| Source | Who | Used for |
| --- | --- | --- |
| `kfgqpc` | ʿAlī al-Ḥudhayfī (first choice), recorded by the King Fahd Complex. Māhir al-Muʿayqilī is second choice. | Whole verses, and Qur'anic words in lessons. |
| `contracted` | A reciter with an ijāza, under contract. | Letter names and drill syllables (بَ، بِ، بُ…). These sounds do not occur in isolation in continuous recitation. |

Al-Muʿayqilī's recordings are not a King Fahd Complex production, so they need their own licence before use.

## Clip types

- `letter.<id>`: a letter's name, e.g. `letter.ba`. File `letters/ba.mp3`.
- `syl.<letter>.<vowel>`: a drill syllable, e.g. `syl.ba.a`. File `syllables/ba-a.mp3`.
- `ayah.<surah>.<verse>`: a whole verse. File `ayah/112003.mp3` (EveryAyah-style naming).
- `word.<surah>.<verse>.<arabic>`: a word or phrase from a lesson. It plays a **segment of the verse file**: fill in `start` and `end` (seconds) and it plays only that part. Until timed, it plays the whole verse. No file needs to be cut, so the reciter's recordings stay unaltered. A separate `words/…` file can be used instead by setting the clip to `ready`.

**Current setting (interim, chosen by the owner on 2026-11-30):** verses stream from EveryAyah's al-Ḥudhayfī 64 kbps files. Replace this with licensed files before commercial use.

### Word timings

Every lesson word cut from a verse already has `start` and `end`. They come from `scripts/data/hudhaify-word-timings.json`, which `npm run audio:manifest` reads.

- **How they were found.** Quran.com publishes word timings for recitations by other reciters. Al-Ḥudhayfī's recitation of each verse was lined up against nine of them (dynamic time warping on the sound), and the median of the nine answers kept. Tested by hiding al-ʿAfāsī's published timings and predicting them from the others: most words land within about 50 ms.
- **`timing` on each clip.** `aligned` means the references agreed. `aligned-check` means the references disagreed (typical distance from the median above 150 ms, often at a long madd or a joined word), so give it a listen. After checking or correcting a clip by ear, set `timing` to `manual`: a rebuild then keeps your values.
- **The timings only fit these exact files.** If the verse audio changes (for example to licensed files from the King Fahd Complex), measure again; a test fails if the verse source no longer points at `Hudhaify_64kbps`.
- `docs/audio-checklist.csv` lists every word clip with its times and `timing`, so the ones marked `aligned-check` are easy to find.

If verse audio is hosted elsewhere under licence, set `sources.kfgqpc.ayahUrlTemplate`, e.g. `https://example.org/hudhaify/{sss}{aaa}.mp3`. Every verse in the reader then gets audio.

## Adding audio

1. Put the file under `public/audio/<file>` (path shown in the manifest), or fill `start`/`end` for a word.
2. Set its `status` to `ready`.
3. Run `npm run audio:manifest`. It keeps your edits and adds any new clips the lessons need.

`docs/audio-checklist.csv` lists every clip with its Arabic text and transliteration. Hand it to the reciter or editor.
