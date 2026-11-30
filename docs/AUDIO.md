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

If verse audio is hosted elsewhere under licence, set `sources.kfgqpc.ayahUrlTemplate`, e.g. `https://example.org/hudhaify/{sss}{aaa}.mp3`. Every verse in the reader then gets audio.

## Adding audio

1. Put the file under `public/audio/<file>` (path shown in the manifest), or fill `start`/`end` for a word.
2. Set its `status` to `ready`.
3. Run `npm run audio:manifest`. It keeps your edits and adds any new clips the lessons need.

`docs/audio-checklist.csv` lists every clip with its Arabic text and transliteration. Hand it to the reciter or editor.
