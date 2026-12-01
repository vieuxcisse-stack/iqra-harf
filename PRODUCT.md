# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Adults and young people who want to learn to read the Qur'an in Arabic script with tajwīd, starting from zero or from shaky basics. They read French or English, not Arabic. Most use a phone, in short sessions at home, often without a teacher next to them. (From the README, the curriculum and Papa's brief. Age range and audience mix are inferred, not confirmed.)

## Product Purpose
Iqra Harf teaches reading letter by letter: the alphabet, joined writing, short vowels, reading the muṣḥaf, tajwīd, then short surahs. 35 lessons in 6 stages, each with an exercise (70% to pass), a review mode that brings back missed items, an alphabet reference and a reader for the whole muṣḥaf. Success is a learner who can read a short surah correctly, with the right rules, on their own.

## Positioning
Free, no ads, no account needed. Every lesson is written from scratch for this project. Every Qur'anic example is quoted verbatim from the King Fahd Complex Ḥafṣ text, and the test suite fails if an example does not match. Audio comes from recognised reciters: Sheikh ʿAlī al-Ḥudhayfī for verses and words, and a reciter with an ijāza (to be contracted) for letters and syllables.

## Operating Context
- Live at iqraharf.wise2know.com, deployed by Cloudflare Pages from `main`.
- Installable PWA that works offline once installed.
- Progress lives in the browser (`localStorage`), with export and import to a file. Sign-in is optional and only for syncing (Supabase, not yet switched on).
- Lessons must be reviewed by a teacher with an ijāza before public launch.

## Capabilities and Constraints
- Stack: Vite, React 19, TypeScript, React Router, vite-plugin-pwa. No CSS framework.
- Bilingual FR/EN with an in-app switch. French is the default language.
- Light and Dark modes.
- Verse audio is interim (EveryAyah, Hudhaify 64 kbps). 105 lesson word clips are timed against those exact files in `scripts/data/hudhaify-word-timings.json`; changing the source means redoing the timings.
- Papa may use the content commercially later, so every licence (fonts, audio, images, code) must allow commercial use.
- Open: the name of the letters and syllables reciter.

## Brand Commitments
- Name: Iqra Harf. Logo (chosen 2026-12-01, concept C): a cream pointed arch around an open page, with a gold-leaf diamond above it, on an emerald rounded square (`public/favicon.svg`, `public/logo-mark.svg`; concepts in `design/logo/`). Brand colour emerald `#0F5E57`.
- Reciter credit "Recitation: Sheikh ʿAlī al-Ḥudhayfī" is shown wherever his audio plays.
- UI copy is plain and human, in both languages, with no em-dashes.
- Nothing may be traceable to Dame Seck's material.

## Evidence on Hand
- The full curriculum in `src/content/`, the muṣḥaf text in `public/data/quran/`, verse audio and word timings.
- No testimonials, user numbers, endorsements or press exist. Do not invent any.

## Product Principles
1. The text of the Qur'an is treated with care: verbatim, legible, never decorative.
2. Free and open to everyone: no paywall, no forced account, no locked lessons.
3. Small steps with immediate feedback, so a learner alone can tell they are progressing.
4. Equal quality in French and English.
5. Works anywhere, including offline and on cheap phones.

## Accessibility & Inclusion
WCAG 2.1 AA. Generous Arabic line height so vowel marks (tashkīl) are never clipped. Colour never carries meaning alone (tajwīd colours have labels). Respect reduced motion. Keyboard and screen reader support for quizzes.
