# Iqra Harf design system

This file is the source of truth for how Iqra Harf looks, moves and speaks. Read it before changing any UI. It was written from an audit of the codebase on 2026-11-30 (branch `feat/dynamic-interactive-ui`), when the app moved from a static layout to a tactile, interactive one.

## 1. What the product is

A free web app (installable PWA) for learning to read the Qur'an with tajwīd, in French and English. Learners are mostly adults starting from zero, often on a phone, often in short sessions. The interface should feel calm, warm and serious about the text, and quick and rewarding to use. It is a study companion, not a game: rewards are quiet, never noisy.

Design principles, in order of priority:

1. **The Arabic comes first.** Qur'anic text is never cropped, squeezed, recoloured for decoration, or animated letter by letter in a way that breaks its shaping.
2. **Every tap answers.** Anything you can press gives an immediate physical response (press depth, colour, sound where there is audio).
3. **One thing at a time.** A lesson screen shows the current step clearly. Navigation stays out of the way.
4. **Calm motion.** Motion explains state changes. It never loops for decoration, and it switches off under `prefers-reduced-motion`.
5. **Two languages, equal care.** Every string exists in FR and EN, and layouts are checked with the longer French copy.

## 2. Non-negotiable guardrails

Any PR that breaks one of these is rejected, whatever it improves.

### Brand and modes
- Keep the **emerald-green identity**: primary `#0F5E57` (light) and `#5FBCAE` (dark), with the gold accent from the logo. The logo (`public/favicon.svg`, `Logo` in `Icons.tsx`) and PWA theme colour `#0F5E57` stay unchanged.
- Keep **Light and Dark mode**: system preference by default, manual override stored in `iqraharf.theme`, applied through `:root[data-theme]`. Every new token gets a dark value.
- Keep **FR/EN switching** (`iqraharf.lang`, `useI18n`). No hard-coded user-facing text in components: every string goes through `src/i18n/strings.ts`, in both languages.

### Audio and reciters (do not touch)
- `scripts/data/hudhaify-word-timings.json` is not edited, regenerated or reformatted.
- The **105 timed word clips** keep their ids, timings and playback path (`src/lib/audio.ts`, `src/lib/audioIds.ts`, `public/audio/manifest.json` generation).
- The **"Recitation: Sheikh ʿAlī al-Ḥudhayfī"** badge (`Reciter` component, `audio.byLabel`, `RECITERS.kfgqpc`) keeps its wording and stays visible wherever verse or word audio plays. Restyling must keep it at least as prominent as the bold green pill from PR #5.
- The **placeholder for the upcoming letter and syllable reciter** stays: `RECITERS.contracted = null`, the About page fallback text, and the "Audio coming soon" state of disabled play buttons.

### Data and offline
- These `localStorage` keys (all prefixed `iqraharf.`) keep their names and formats: `progress.v1` (lessons, days), `review.v1` (Leitner boxes, `INTERVALS = [1, 2, 4, 8]`), `theme`, `lang`, `qsize`, `tajwid`. New UI state may add keys but never renames or migrates these.
- The `/revision` spaced-repetition schedule is not changed by the redesign.
- Offline PWA support stays: `vite-plugin-pwa` config, precache patterns, runtime caches for `/data/quran/` and `/audio/`, and the update prompt. New fonts are self-hosted (Fontsource) so they are precached; no web font is loaded from a CDN.

### Arabic typography (tashkīl clearance)
- Arabic uses `--font-ar` (Scheherazade New, which covers U+065E). Do not swap it.
- Arabic line height is never below **1.9** for single words and **2.2** for running Qur'anic text (`--ar-lh-tight`, `--ar-lh-text`).
- Any box that holds Arabic gets vertical padding of at least `0.25em` above and below the line box, and **never `overflow: hidden`** on the vertical axis. Fixed heights on Arabic containers are not allowed; use `min-height`.
- Arabic is not letter-spaced, not set in faux bold, and not transformed (no `scale` animations on Qur'anic text; containers may move, the text inside does not distort).

### Copy
- All UI copy follows the human-prose-writer rules: plain words, short sentences, active voice, no hype, no filler.
- **No em-dashes (—) in UI text**, in either language. Use a full stop, comma, colon or parentheses. French keeps its spacing rules (space before `:`, `?`, `!`, guillemets « »).

## 3. Tokens

All tokens live as CSS custom properties on `:root` in `src/styles.css`, with dark values under `@media (prefers-color-scheme: dark) :root:not([data-theme='light'])` and `:root[data-theme='dark']`.

### Colour

Existing tokens keep their names so nothing breaks. New tokens are additions.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--bg` | `#FBF8F1` | `#0F1615` | Page (paper) |
| `--surface` | `#FFFFFF` | `#172120` | Cards |
| `--surface-2` | `#F4EFE3` | `#1D2928` | Wells, Arabic stages |
| `--surface-raised` (new) | `#FFFFFF` | `#1F2C2A` | Sheets, quiz card |
| `--ink` | `#1D2826` | `#EBE6DA` | Text |
| `--muted` | `#5B6764` | `#A3ADA9` | Secondary text |
| `--line` | `#E5DECE` | `#2B3836` | Borders |
| `--primary` | `#0F5E57` | `#5FBCAE` | Brand emerald, main actions |
| `--primary-strong` (new) | `#0A4540` | `#3F9C8F` | Pressed edge under primary buttons |
| `--primary-soft` | `#E3EFEC` | `#1B3431` | Selected, current |
| `--accent` | `#865C16` | `#DDB066` | Gold: "next up", ayah markers |
| `--accent-soft` | `#F6EAD2` | `#3A2F1C` | Tips, highlights |
| `--good` / `--good-soft` | `#1F7A4A` / `#E2F2E8` | `#6CC796` / `#17342A` | Right answer, done |
| `--bad` / `--bad-soft` | `#B23B2E` / `#F8E4E0` | `#F08A7C` / `#3D1F1B` | Wrong answer |
| `--focus` | `#2B7CD3` | `#2B7CD3` | Focus ring |
| `--tj-*` | unchanged | unchanged | Tajwīd rule colours (each also has a text label) |

Contrast: text tokens meet WCAG AA (4.5:1) on `--bg`, `--surface` and `--surface-2` in both modes. Colour never carries meaning alone: right/wrong also use an icon and text, tajwīd colours have a legend.

### Typography

| Role | Font | Licence | Notes |
| --- | --- | --- | --- |
| Display (`--font-display`) | **Alegreya** Variable (400 to 800) | SIL OFL 1.1 | Headings, big numbers, lesson titles. Calligraphic, pen-drawn rhythm that sits well next to naskh. |
| UI and body (`--font`) | **Alegreya Sans** (400, 500, 700) | SIL OFL 1.1 | Same designers as Alegreya, so the two match. Humanist, warm, very legible at small sizes. |
| Arabic (`--font-ar`) | **Scheherazade New** (400, 700) | SIL OFL 1.1 | Unchanged. 700 only for UI emphasis, never inside Qur'anic text. |

Both new families were checked glyph by glyph: they cover French (é è ê à ç ô û œ « ») and every transliteration character used in the lessons (ʿ ʾ ā ī ū ḥ ṣ ḍ ṭ ẓ ḏ ṯ ġ š and capitals). Inter is removed. All three families are installed from Fontsource (`@fontsource-variable/alegreya`, `@fontsource/alegreya-sans`, `@fontsource/scheherazade-new`) and only `latin` and `latin-ext` subsets are imported, so they are precached for offline use. OFL allows commercial use, embedding and self-hosting.

Type scale (ratio about 1.2, fluid between 360px and 1080px):

| Token | Size | Line height | Font |
| --- | --- | --- | --- |
| `--fs-xs` | 0.8rem | 1.4 | Sans |
| `--fs-sm` | 0.9rem | 1.5 | Sans |
| `--fs-base` | 1.0625rem (17px) to 1.125rem (18px) | 1.6 | Sans |
| `--fs-lg` | 1.25rem | 1.4 | Display |
| `--fs-xl` | clamp(1.5rem, 3vw, 1.85rem) | 1.25 | Display |
| `--fs-2xl` | clamp(2rem, 5vw, 2.9rem) | 1.15 | Display |
| `--ar-sm` | 1.9rem | 1.9 | Arabic |
| `--ar-md` | 2.4rem | 1.9 | Arabic |
| `--ar-lg` | clamp(3.2rem, 10vw, 4.2rem) | 1.8 | Arabic |
| `--ar-hero` | clamp(5rem, 18vw, 9rem) | 1.5 | Arabic |
| `--ar-lh-tight` / `--ar-lh-text` | 1.9 / 2.25 | | Arabic minimums |

### Space, radius, elevation

- Spacing on a 4px grid: `--s-1` 4, `--s-2` 8, `--s-3` 12, `--s-4` 16, `--s-5` 24, `--s-6` 32, `--s-7` 48, `--s-8` 64. Page gutter stays 16px on phones.
- Radius: `--r-sm` 10px, `--r-md` 14px (cards, existing `--radius`), `--r-lg` 22px (quiz, sheets, hero), `--r-pill` 999px.
- Elevation: `--e-1` (resting card), `--e-2` (hover, raised), `--e-3` (sheet, toast). Dark mode uses deeper, softer shadows.
- **Press depth** (new, the core of the tactile feel): pressable elements sit on a 3px "edge" (`box-shadow: 0 3px 0 var(--edge)`) and drop by 2px on `:active`, so they feel like keys. Primary edge is `--primary-strong`; neutral edge is `--line`.

### Motion

| Token | Value | Use |
| --- | --- | --- |
| `--dur-1` | 120ms | Press, hover |
| `--dur-2` | 220ms | Colour and state changes, tab indicator |
| `--dur-3` | 360ms | Cards entering, sheets, progress fills |
| `--ease-out` | `cubic-bezier(0.2, 0.8, 0.2, 1)` | Default |
| `--ease-spring` | `cubic-bezier(0.34, 1.4, 0.64, 1)` | Small overshoot for "right answer" and completion only |

Under `prefers-reduced-motion: reduce`, all transforms and entrance animations are removed; colour changes stay so state is still visible. No animation library is added: CSS transitions, `@keyframes` and the View Transitions API where supported.

## 4. Interactive layout plan

### App shell
- **Phone:** bottom tab bar with 4 tabs (Lessons, Alphabet, Read, Progress). A sliding emerald pill marks the active tab. The Lessons tab shows a small gold dot with the number of reviews due today.
- **Desktop (≥ 820px):** top bar with the same tabs and the same sliding indicator. Language and theme toggles stay top right.
- Page changes use a short cross-fade (View Transitions API, skipped where unsupported or when motion is reduced). Focus still moves to the page `h1`.

### Home ("Today")
- **First visit:** large ٱقۡرَأۡ on a paper stage that fades in, one sentence on what the app does, one primary button ("Start the first lesson").
- **Returning learner:** a "Today" panel replaces the hero: the next lesson as a big card (its Arabic emblem, title, minutes, an emerald progress ring for the course), the streak in days, and a review card when items are due. One tap resumes.

### Lessons (`/lecons`)
- Each stage becomes a **path**: lessons are round nodes on a vertical line, with title and minutes beside them. Done nodes are filled emerald with a check; the next lesson is gold and gently raised; others are outlined. Nothing is locked: any lesson can be opened.
- Each stage header shows its own progress ring (for example 3 of 6) and stays sticky while you scroll through it.
- The review call to action sits above the path when items are due.

### Lesson (`/lecons/:id`)
- A thin reading-progress bar under the top bar fills as you scroll through the lesson.
- Blocks enter with a short rise as they scroll into view (once only).
- Letter cards, syllable pads and examples are pressable keys: tap to play, the key stays lit while its audio plays. Unavailable audio shows the existing "Audio coming soon" state, never an error.
- The reciter pill stays directly under the audio it credits.
- **Quiz** opens as a focused card: big Arabic stage, answer keys with press depth, number keys 1 to 4 to pick, Enter to check. A right answer gives a green fill and a small spring pop on the key (not on the Arabic); a wrong one gives a short horizontal nudge and shows the right key. The result screen counts up to the score and fills a ring.

### Alphabet (`/alphabet`)
- Grid of letter keys. Filters as chips: all, sun or moon letters, heavy letters. Tapping a key opens a sheet with its four forms, point of articulation and qualities, with swipe or arrow keys to move to the next letter.

### Read (`/lire`)
- Surah list with instant search (already there) and pressable rows.
- Inside a surah: a sticky toolbar with text size as a segmented control (stored in `qsize`) and the tajwīd colours switch (stored in `tajwid`). Ayah text keeps `--ar-lh-text` or more. The reciter pill stays above the text.

### Review (`/revision`)
- Same quiz card as lessons, with a header showing how many items are left today. Finishing shows a calm "all done for today" state with the date of the next review.

### Progress (`/progres`)
- Stat tiles with counting numbers (lessons done, streak, average score).
- A 12-week activity grid built from `progress.v1.days`.
- Export, import and sync sections keep their current behaviour, restyled.

## 4b. References (Mobbin, 2026-11-30)

What we take from apps that do this well, and what we leave out.

- **Lesson path:** [Noom course map](https://mobbin.com/screens/3ef3dce1-8f8e-416b-b8c2-5d52d177fe26) is closest to our tone: paper background, serif titles, one connecting line, labels beside the nodes. [Bloom](https://mobbin.com/screens/a0fdac30-b299-4cea-9cbc-56148bf0956f) shows the same idea with check circles on a dashed line and a sticky "Continue" button. We follow that layout for `/lecons`.
- **Current lesson node:** [Mimo](https://mobbin.com/screens/27a887e2-e968-4117-997f-4ce126f12fef) puts a small progress ring inside the current node. We use it for the "next" node when a lesson was started but not passed.
- **Pressable keys:** [Vocabulary](https://mobbin.com/screens/311c468b-568a-4f31-bec8-0f1d664176e5) uses hard-edged keys with a solid bottom edge on a cream background with a serif face. That is the press-depth look in section 3, on our paper colour.
- **Answer feedback:** [Nibble](https://mobbin.com/screens/93499943-b5af-4860-a9b2-23740d190ccd) opens the explanation inside the right answer, with one "Continue" button pinned at the bottom. [Quizlet](https://mobbin.com/screens/4f303c97-3a12-49ee-83ab-97254c04e17b) marks the right answer with a dashed outline after a wrong pick and a kind line of text. Our quiz does both: explanation inside the feedback, right key outlined, a pinned Check / Continue button on phones.
- **Left out on purpose:** mascots, confetti, coins and gems, hearts or lives, and locked lessons ([Duolingo](https://mobbin.com/screens/2656db04-1eb5-4568-9e7d-132256423855), [Alan](https://mobbin.com/screens/0beb6ddd-93bb-49de-bb61-ce71c2017e76)). They do not fit learning to read the Qur'an, and locks would go against "free to open any lesson".

## 5. Components

| Component | States to design | Notes |
| --- | --- | --- |
| Button (`.btn`) | rest, hover, pressed, focus, disabled, loading | Primary has press depth. Minimum 48px tall. |
| Key (`.key`, new) | rest, hover, pressed, playing, selected, right, wrong, disabled | Shared by letter cards, syllables, quiz choices. Minimum 56px. |
| Path node (new) | done, next, todo, focus | 56px circle, label to the side. |
| Progress ring (new) | 0 to 100% | SVG, animates on mount, has a text equivalent for screen readers. |
| Reciter pill | default | Unchanged wording and prominence. |
| Sheet (`dialog.sheet`) | open, closing | Slides up on phones, centred on desktop. |
| Toast | update available | Unchanged behaviour. |

## 6. Accessibility

- Touch targets at least 44 × 44px (keys 56px).
- Keyboard: every interactive element reachable, visible focus ring (`--focus`), quiz shortcuts announced in the quiz help text.
- Screen readers: progress rings and the activity grid have text equivalents; quiz feedback uses `aria-live="polite"`; Arabic spans carry `lang="ar"` and `dir="rtl"`.
- Respect `prefers-reduced-motion` and `prefers-color-scheme`.

## 7. Voice

- Speak to the learner as "vous" in French and "you" in English. Short, encouraging, never childish.
- Name things the way a teacher would: "lesson", "stage", "review", not "module", "unit", "deck".
- Praise effort plainly ("Well done. 9 out of 10."), and make mistakes feel normal ("Not quite. Here is the right answer.").
- No em-dashes, no exclamation marks in a row, no emoji in the interface.

## 8. Tooling notes

The skills named in the original brief (`impeccable`, `taste-skill`, `google-fonts`, `logo-design`) were not installed in the build environment, so their intent (codebase audit, opinionated tokens, font pairing with licence checks, critique and polish passes) was applied by hand. Mobbin references are in section 4b. The logo is unchanged.
