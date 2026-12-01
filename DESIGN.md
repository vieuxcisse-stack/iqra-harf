---
name: Iqra Harf
description: Learn to read the Qur'an letter by letter, with tajwīd. Free, in French and English.
colors:
  emerald: "#0F5E57"
  emerald-deep: "#0A4540"
  emerald-mist: "#E3EFEC"
  emerald-night: "#5FBCAE"
  gold: "#865C16"
  gold-wash: "#F6EAD2"
  gold-leaf: "#D9AE5B"
  paper: "#FBF8F1"
  sheet: "#FFFFFF"
  parchment: "#F4EFE3"
  ink: "#1D2826"
  slate: "#5B6764"
  hairline: "#E5DECE"
  right: "#1F7A4A"
  right-wash: "#E2F2E8"
  wrong: "#B23B2E"
  wrong-wash: "#F8E4E0"
  focus: "#2B7CD3"
  night-paper: "#0F1615"
  night-sheet: "#172120"
  night-ink: "#EBE6DA"
typography:
  display:
    fontFamily: "'Lexend Variable', Lexend, system-ui, sans-serif"
    fontSize: "clamp(2rem, 5vw, 2.9rem)"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "'Lexend Variable', Lexend, system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 3vw, 1.85rem)"
    fontWeight: 700
    lineHeight: 1.25
  title:
    fontFamily: "'Lexend Variable', Lexend, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.35
  body:
    fontFamily: "'Inter Variable', Inter, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "'Inter Variable', Inter, system-ui, sans-serif"
    fontSize: "0.86rem"
    fontWeight: 700
    lineHeight: 1.4
  arabic-text:
    fontFamily: "'Scheherazade New', 'Noto Naskh Arabic', serif"
    fontSize: "1.9rem"
    fontWeight: 400
    lineHeight: 2.25
  arabic-glyph:
    fontFamily: "'Scheherazade New', 'Noto Naskh Arabic', serif"
    fontSize: "clamp(3.2rem, 10vw, 4.2rem)"
    fontWeight: 400
    lineHeight: 1.8
rounded:
  sm: "10px"
  md: "14px"
  lg: "22px"
  pill: "999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "24px"
  "6": "32px"
  "7": "48px"
  "8": "64px"
components:
  button-primary:
    backgroundColor: "{colors.emerald}"
    textColor: "{colors.sheet}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "48px"
  button-secondary:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "48px"
  key:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: "56px"
  key-selected:
    backgroundColor: "{colors.emerald-mist}"
    textColor: "{colors.emerald}"
  key-right:
    backgroundColor: "{colors.right-wash}"
    textColor: "{colors.right}"
  key-wrong:
    backgroundColor: "{colors.wrong-wash}"
    textColor: "{colors.wrong}"
  card:
    backgroundColor: "{colors.sheet}"
    rounded: "{rounded.md}"
    padding: "20px"
  reciter-pill:
    backgroundColor: "{colors.emerald-mist}"
    textColor: "{colors.emerald}"
    rounded: "{rounded.pill}"
    padding: "6px 14px 6px 10px"
  chip:
    backgroundColor: "{colors.parchment}"
    textColor: "{colors.slate}"
    rounded: "{rounded.pill}"
    padding: "2px 8px"
---

# Design System: Iqra Harf

This file is the source of truth for how Iqra Harf looks, moves and speaks. Product facts live in [PRODUCT.md](PRODUCT.md). It was written from an audit of the code on 2026-11-30 (branch `feat/dynamic-interactive-ui`), for the move from a static layout to a tactile, interactive app. Values in the frontmatter are normative; the prose explains where and why.

## Overview

**Creative North Star: "The Teacher's Desk"**

A quiet wooden desk with a good lamp: cream paper, an emerald binding, a little gold at the edges, and a teacher who answers the moment you touch something. The Arabic is the reason the desk exists, so it sits large, unhurried and fully voweled on its own stage. Everything around it is plain, warm and close at hand.

Density is low. One task per screen on phones: a lesson step, a question, a surah. Interaction is physical. Things you can press look like keys and sink when pressed; audio keys stay lit while they speak. Rewards are quiet: a green fill, a small spring, a ring that closes. No mascots, confetti, coins, hearts or locks.

The look keeps the incumbent identity (emerald, paper, gold, Scheherazade New). Latin type is Lexend for titles and Inter for everything else: open, even and very legible, so the naskh stays the only expressive script on the page.

**Key Characteristics:**
- Paper and emerald, with gold kept for "next" and ayah markers.
- Arabic on its own parchment stage, never cramped, never clipped.
- Pressable keys with a visible bottom edge.
- Calm, short motion that explains state, off under reduced motion.
- Equal care for French and English.

## Colors

A warm paper ground, one emerald voice, and gold used sparingly as the "look here" signal.

### Primary
- **Mushaf Emerald** (`emerald`): main actions, active tab, done lessons, reciter pill text, links. In Dark mode it becomes **Night Emerald** (`emerald-night`).
- **Deep Emerald** (`emerald-deep`): the pressed bottom edge under primary buttons and done path nodes. Never a text colour.
- **Emerald Mist** (`emerald-mist`): selected keys, the reciter pill, current-tab background.

### Secondary
- **Illumination Gold** (`gold`, with `gold-wash` behind tips and the review prompt): the next lesson, stage numbers, ayah number rings, the review dot on the Lessons tab. **Gold Leaf** (`gold-leaf`) only appears in the logo.

### Neutral
- **Paper** (`paper`): page background. **Sheet** (`sheet`): cards and keys. **Parchment** (`parchment`): the stage behind Arabic, wells, chips.
- **Ink** (`ink`) for text, **Slate** (`slate`) for secondary text, **Hairline** (`hairline`) for borders.
- Dark mode: `night-paper`, `night-sheet`, `night-ink`, plus the existing dark values in `src/styles.css` (surface-2 `#1D2928`, muted `#A3ADA9`, line `#2B3836`, accent `#DDB066`, good `#6CC796`, bad `#F08A7C`).

### Appearance modes
Four modes, chosen from the top-bar Appearance menu: **Light**, **Dark**, **Night** and **System** (follows the OS, the default). Night is true black (`#000000` page, `#0C0F0F` cards) for OLED screens, with ink toned down to `#C2BCB0` (about 10:1 instead of 13:1) and every accent and tajwīd colour dimmed a step, so late reading does not glare. Night tokens live in `:root[data-theme='night']`, after both dark blocks.

### Reading surfaces
Three surfaces behind the Qur'an text in the reader only (`--sf-*` tokens, one set per mode): **Crisp paper** (default, the card colour as before), **Parchment** (`#F8F3E6`) and **Soft sage** (`#F2F5ED`), each with its own hairline. Ink stays above 12:1 on each. The playing verse gets an emerald border and a light emerald tint (at most 9% primary), and the tajwīd colours are checked against that tint too.

### Feedback and tajwīd
- **Right** (`right` on `right-wash`) and **Wrong** (`wrong` on `wrong-wash`), always paired with an icon and words.
- Tajwīd rule colours (`--tj-*`) are generated by `scripts/tajwid-palette.mjs`, one palette per mode (Light, Dark, Night) and per reading surface (Paper, Parchment, Sage), plus one for lessons. Each rule keeps a fixed hue (madd red, ikhfāʾ orange, ghunna green, qalqala teal, silent letters steel blue, idghām violet, iqlāb magenta) and the script picks the most vivid version that keeps at least 4.5:1 on the surface and on the playing-verse tint (5.5:1 in Dark, 5:1 in Night) and stays well apart from the ink, so a coloured letter never reads as plain text. Silent letters are a solid colour, never an opacity. `tests/tajwid-contrast.test.ts` checks the shipped CSS. The Arabic text carries `translate="no"` so browser translators leave the coloured letters alone. They always come with a legend.

### Named Rules
**The One Emerald Rule.** Emerald marks what you can do or what you have done. It is never used as decoration behind Arabic text.
**The Gold Means Next Rule.** Gold appears on at most one interactive thing per screen: the next step.

## Typography

**Display Font:** Lexend Variable, 600 to 700 (fallback system-ui)
**Body Font:** Inter Variable, 400, 500, 700 (fallback system-ui)
**Arabic Font:** Scheherazade New, 400 (fallback Noto Naskh Arabic)

**Character:** Lexend was designed to make reading easier, with wide, open letters and generous spacing, so titles stay calm and clear above large Arabic. Inter is a neutral, highly legible interface face that stays crisp at small sizes on phones. Papa chose this pairing (card B6) on 2026-12-01 from a comparison of 30 pairings set beside the muṣḥaf text. Both cover French and every transliteration character the lessons use (ʿ ʾ ā ī ū ḥ ṣ ḍ ṭ ẓ ḏ ṯ ġ š and capitals), which was checked in the shipped font files; Fraunces, Figtree, DM Sans and Manrope do not. All three families are SIL OFL 1.1 (commercial use allowed) and self-hosted with Fontsource variable packages. Only `latin` and `latin-ext` files are precached for offline use (the PWA ignores Cyrillic, Greek and Vietnamese subsets). KFGQPC Uthmanic Script HAFS is not used: its licence forbids modifying the font and is unclear on web embedding.

### Hierarchy
- **Display** (700, clamp 2rem to 2.9rem, 1.15): page titles, the result score.
- **Headline** (700, clamp 1.5rem to 1.85rem, 1.25): stage names, section titles.
- **Title** (600, 1.25rem, 1.35): lesson titles in the path, card titles.
- **Body** (400, 17px on phones to 18px, 1.6): lesson prose, max 68ch.
- **Label** (700, 0.8rem to 0.92rem): meta lines under titles, badges, chips. No eyebrow labels above headings: a heading carries its own weight.
- **Arabic text** (400, 1.9rem default, user-adjustable via `qsize`, line height at least 2.25): ayahs and examples.
- **Arabic glyph** (400, clamp 3.2rem to 4.2rem, line height at least 1.8): single letters, quiz prompts. Hero ٱقۡرَأۡ goes up to 9rem at 1.5.

### Named Rules
**The Tashkīl Clearance Rule.** Arabic line height is never below 1.9 for single words and 2.25 for running text. Any box holding Arabic has at least 0.25em of padding above and below, uses `min-height` not `height`, and never clips vertically (`overflow: hidden` is banned on those boxes).
**The Untouched Script Rule.** Arabic is never letter-spaced, faux-bolded, scaled by an animation or used as ornament. Containers may move; the script does not distort.

## Layout

- Single column on phones with a 16px gutter. Container max 1080px; lessons and reading max 760px.
- Phone: bottom tab bar with 5 tabs (Lessons, Alphabet, Read, Tajwīd, Progress) and a sliding emerald pill for the active tab. Desktop from 820px: top bar with the same tabs and indicator; language and theme toggles stay top right.
- Spacing on a 4px grid (frontmatter `spacing`). Sections are 32 to 48px apart; items in a group 8 to 12px.
- Quiz on phones: Check and Continue are pinned to the bottom above the safe area.
- Page changes use a short cross-fade through the View Transitions API where supported. Focus still moves to the page `h1`.

## Elevation & Depth

A hybrid: surfaces are flat with hairline borders at rest, and depth comes from a solid bottom edge on things you can press.

### Shadow Vocabulary
- **Key edge** (`box-shadow: 0 3px 0 var(--edge)`): every pressable key and primary button. Primary edge is Deep Emerald; neutral edge is Hairline. On `:active` the element moves down 2px and the edge shrinks to 1px.
- **Lift** (`0 1px 2px rgb(29 40 38 / 6%), 0 4px 16px rgb(29 40 38 / 6%)`, existing `--shadow`): hover on cards, the quiz card.
- **Sheet** (`0 12px 40px rgb(29 40 38 / 18%)`): dialogs and the toast. Dark mode uses black at 30 to 40%.

### Motion
- `--dur-1` 120ms (press, hover), `--dur-2` 220ms (state, tab indicator), `--dur-3` 360ms (entrances, sheets, rings).
- `--ease-out` `cubic-bezier(0.2, 0.8, 0.2, 1)` by default; `--ease-spring` `cubic-bezier(0.34, 1.4, 0.64, 1)` only for a right answer and lesson completion.
- Under `prefers-reduced-motion: reduce`, transforms and entrances are removed and colour changes stay. No animation library.

### Named Rules
**The Earned Depth Rule.** Only pressable things have an edge. A card that is not a button never gets one.

## Shapes

Gently rounded and friendly, never bubbly. Cards 14px, small items 10px, the quiz card, sheets and the hero stage 22px, buttons, chips, tabs and the reciter pill fully round. Path nodes are 56px circles joined by a 2px line (solid for done stretches, dashed ahead). Arabic stages are parchment rectangles with 14px corners.

## Components

### Buttons
- **Shape:** fully round (999px), at least 48px tall.
- **Primary:** Mushaf Emerald with white text and a Deep Emerald key edge. Hover brightens slightly; press sinks 2px.
- **Secondary:** Sheet with Ink text, Hairline border and neutral edge. **Ghost:** emerald text only, for back links.
- **Focus:** 3px `focus` ring, 2px offset. **Disabled:** 50% opacity, no edge.

### Keys (signature)
Letter cards, syllable pads, example tiles and quiz answers share one key. Sheet background, Hairline border, neutral edge, 14px corners, at least 56px. States: hover (emerald border), pressed (sinks), playing (emerald fill, white glyph, stays lit while audio plays), selected (Emerald Mist), right (green wash, small spring on the key), wrong (red wash, short sideways nudge), and disabled audio ("Audio coming soon", muted). Number keys 1 to 4 pick, Enter checks.

### Lesson path (signature)
Vertical line of 56px nodes with title and minutes beside each. Done: filled emerald with a check. Next: gold ring, raised, with a small progress ring if started. Not started: outlined. Nothing is locked. Each stage header shows a progress ring (for example 3 of 6) and stays sticky while you scroll through that stage.

### Cards / Containers
Sheet background, Hairline border, 14px corners, 20px padding, flat at rest, Lift on hover only when the whole card is a link.

### Chips
Parchment with Slate text, fully round. Selected filter chips switch to Emerald Mist with emerald text.

### Navigation
Phone bottom bar on Sheet with a top Hairline, icon plus label, emerald active pill that slides between tabs. A gold dot on Lessons shows reviews due today. Desktop top bar on translucent Paper with blur.

### Reciter pill
Emerald Mist pill with a microphone icon and "Recitation:" followed by the name in bold emerald. Wording, colour and prominence are fixed (see Guardrails).

### Progress ring and activity grid
SVG ring that fills on mount, with a text equivalent for screen readers. The activity grid shows 12 weeks of `progress.v1.days`, emerald for active days, Parchment otherwise.

## Do's and Don'ts

### Do:
- **Do** put Arabic on a Parchment stage with line height of at least 1.9 (single words) or 2.25 (running text).
- **Do** give every pressable thing the key edge and a pressed state, and every audio key a playing state.
- **Do** pair every right or wrong colour with an icon and a sentence.
- **Do** write every string in both FR and EN, check layouts with the longer French text, and keep French spacing before `: ? !` and « ».
- **Do** give every new colour token a dark value under both dark selectors.

### Don't:
- **Don't** clip, scale or letter-space Arabic, or set a fixed height on a box that holds it.
- **Don't** use em-dashes in UI text, in either language.
- **Don't** add mascots, confetti, coins, hearts, lives or locked lessons.
- **Don't** use gold on more than one interactive element per screen.
- **Don't** load fonts or scripts from a CDN; everything is self-hosted so the PWA works offline.
- **Don't** put an eyebrow label above a heading, or a coloured bar down one side of a card.
- **Don't** use Unicode arrows or emoji as icons; use the SVG set in `Icons.tsx`.
- **Don't** scatter entrance animations. The authored moments are the hero settle on first visit, the quiz answer (spring or nudge) and the result ring.

## Guardrails (non-negotiable)

Any change that breaks one of these is rejected, whatever it improves.

- **Brand and modes.** Emerald `#0F5E57` (dark `#5FBCAE`), the logo (`public/favicon.svg`, `Logo` in `Icons.tsx`) and PWA theme colour stay. Light, Dark and Night modes stay: system default, override in `iqraharf.theme`, applied via `:root[data-theme]`. FR/EN switching stays (`iqraharf.lang`, `useI18n`), with no hard-coded user-facing text.
- **Audio, do not touch.** `scripts/data/hudhaify-word-timings.json` is not edited, regenerated or reformatted. The 105 timed word clips keep their ids, timings and playback path (`src/lib/audio.ts`, `src/lib/audioIds.ts`, manifest generation). The "Recitation: Sheikh ʿAlī al-Ḥudhayfī" badge (`Reciter`, `audio.byLabel`, `RECITERS.kfgqpc`) keeps its wording and stays at least as prominent as in PR #5, wherever verse or word audio plays. The placeholder for the upcoming letter and syllable reciter stays: `RECITERS.contracted = null`, the About page fallback text, and the "Audio coming soon" state.
- **Data and offline.** These `localStorage` keys (prefix `iqraharf.`) keep their names and formats: `progress.v1`, `review.v1` (with `INTERVALS = [1, 2, 4, 8]`), `theme`, `lang`, `qsize`, `tajwid`. `theme` also accepts `night`; System is still stored as no value. Reader keys added later: `autoplay`, `translation`, `wholeQuran` (`on`/`off`), `surface` (`paper`, `parchment`, `sage`), `translationEdition.<lang>`, and the listening bookmark `recitation.v1` (`{surah, ayah, mode, at}`), which is separate from lesson progress. Account and sync keys added later: `goals.v1`, `favourites.v1`, `bookmarks.v1`, `notes.v1`, `profile.v1`, `prefs.at` (time of the last settings change) and `recitation.clearedAt`. Study hub keys added later: `reminder.v1` (`{on, time, dismissed, notified}`, device only, not synced), `goals.seen` (verses already counted today, so a verse read and then heard counts once), `notebook.sort` (`newest`, `oldest`, `name`, `mushaf`) and `support.draft` (unsent contact form). Favourite, bookmark and note keys inside `favourites.v1`, `bookmarks.v1` and `notes.v1`: a verse is `2:255`, a tajwīd card is `t:<slug>`. Streak, review deck and lesson parts keys added later: `deck.v1` (daily review deck: `{items: {key: {stage, due, first, at, lapses, off?}}, log: {day: answers}}`, keys `letter:<id>`, `l:<lessonId>`, `t:<slug>`, `DECK_INTERVALS = [1, 3, 7, 16, 35, 90]`) and `steps.v1` (furthest part read per lesson), both synced (migration 002). The streak stores nothing of its own. New UI state may add keys, never rename or migrate these. The `/revision` schedule does not change. The PWA config, precache patterns, runtime caches for `/data/quran/` and `/audio/`, and the update prompt stay.
- **Tashkīl clearance.** See The Tashkīl Clearance Rule above.
- **Copy.** Plain, human prose (human-prose-writer rules) in both languages. No em-dashes in UI text.

## Interactive Layout Plan

- **Home ("Today").** First visit: large ٱقۡرَأۡ on a paper stage that fades in, one sentence, one button to start. Returning learner: the next lesson as a big card with its emblem and a course ring, the streak, and a review card when items are due.
- **Lessons (`/lecons`).** One path per stage, as described in Components.
- **Lesson (`/lecons/:id`).** Reading progress bar under the top bar. Letters, syllables and examples are keys. The reciter pill stays under the audio it credits. The quiz is a focused card with the Arabic stage, keys, shortcuts, pinned Check and Continue on phones, explanation inside the feedback, and the right key outlined after a wrong pick. The result counts up and closes a ring.
- **Alphabet (`/alphabet`).** Grid of letter keys, filter chips (all, sun or moon letters, heavy letters), and a sheet per letter with its four forms, point of articulation and qualities; arrow buttons and arrow keys move between letters in Arabic order (left is next).
- **Read (`/lire`).** Instant search over pressable surah rows, and a Resume recitation card from the listening bookmark. Inside a surah the sticky header is one slim row: a Play/Pause key, the verse (`Verse 3/7`) and a Settings pill with one mode badge (solid emerald `Qur'an 1→114` or `Auto`, muted `1 verse`) and a dot for the reading surface. Each switch says ON or OFF in its track. The pill opens a popover holding everything else: the On/Off switches (Autoplay `autoplay`, Whole Qur'an `wholeQuran`, Translation `translation`, tajwīd colours `tajwid`), text size (`qsize`), reading surface (`surface`), the English edition, and the tajwīd legend. It closes on a tap outside, on Escape, when Play is pressed, and 3.5 seconds after a change. Autoplay on: the surah is one flowing passage and the page follows the verse being recited; each verse marker is a button that starts from there and shows its place ("3/7"). Autoplay off: one card per verse with play and replay. The translation sits under each verse in the interface language, credited under the reciter pill, which stays above the text.
- **Recitation everywhere.** The recitation (`src/lib/recitation.ts`) lives at app level: it keeps playing across pages, shows a slim mini-player (play or pause, surah and verse, the full reciter credit, next, close) above the bottom bar outside its own reader page, drives the lock-screen controls (play, pause, next, previous, seek), and rewinds to verse 1 when a surah ends. Whole Qur'an mode runs on from one surah to the next until an-Nās. A "Resume recitation" card on `/lire` comes from the listening bookmark.
- **Tajwīd rules (`/tajwid`, alias `/regles`).** A library of 26 rule cards in three levels (Essential 1 to 10, Core reader 11 to 18, Deep dive 19 to 26) with level chips (plus All) and instant search over EN, FR and transliterated Arabic names. Filter and search live in the URL (`?tier=2&q=madd`), so no new storage key. On wide screens the search and chips share one slim sticky row. Each card: number, title in the interface language with the other language under it, the Arabic name, chips for level, length and the reader colour it shares (`--tj-*`), a parchment cue stage showing the mark to spot in the rule colour, a one or two sentence rule, and examples quoted verbatim from the muṣḥaf. Each example has a verse play key (al-Ḥudhayfī, through the app-wide recitation) and "See in surah", which opens `/lire/:n?v=<verse>`; the reader scrolls to that verse and gives it a short neutral glow. The reader's tajwīd legend links each colour to its card (`/tajwid#<slug>`) and to the whole library.
- **Review (`/revision`).** One daily queue, in this order: missed answers (`review.v1`, schedule unchanged), deck items that are due, then up to 6 new letters or lessons from finished lessons. A "Today's review" card gives the count and minutes, a bar for today once answers have been given, and chips for missed, due again and new, and for letters, lessons and tajwīd. Sittings are 15 questions; "Another round" takes the rest. Tajwīd cards join when the learner adds them (the "Add to my review" chip on each card, or "Add the 10 Essential cards"); their question shows the cue mark and asks for the rule. Below: the deck's stages (Learning, Settling in, Steady) as one bar, and the streak. Finishing shows "all done for today" and the date of the next review.
- **Streak.** Gentle on purpose: any study counts (an exercise, a review answer, a verse read or heard), one day off between study days is a rest day, and the streak only starts over after two days in a row without study. Today stays open until midnight, so there is never a warning or a lost-streak screen; a learner who comes back sees "Welcome back". A sprout badge (filled once today counts), the count, the longest streak, and the last seven days as dots (filled with a check, dashed for rest days, an emerald ring for today). Compact on Home, full on Progress and /revision. No flames, freezes, gems or leaderboards.
- **Lesson parts bar.** Replaces the thin scroll bar. Pinned under the top bar: "Part 3 of 8" with the part's name, and one segment per part (each block, then the exercise). Read parts are filled, the current one fills as you scroll, and each segment is a button that jumps to its part. The furthest part reached is saved; Lessons rows and the Home continue card show a small parts bar, and Home offers "Resume at part 3".
- **Account (optional).** A 44px circular avatar at the end of the top-bar tools: Emerald Mist with the learner's initials in Lexend bold once signed in, a Sheet circle with a person icon for guests, and a small gold dot when sync is offline or failing. For guests it opens the sign-in sheet (`dialog.sheet`, 460px wide, a bottom sheet on phones); `/auth` shows the same panel on a card. The panel offers Continue with Google, email and password, "Forgot your password" (which also offers an emailed sign-in link), and always a Continue as a guest exit; there is never a login wall. `/profile` has the large avatar, name and email, a Sync card (status with a coloured icon, Sync now), the Daily goal chips and ring, and the Account card (display name, Sign out, Delete my online copy with a second tap). Without Supabase keys the avatar leads to a guest profile that says accounts are coming.
- **Study notebook (`/carnet`, alias `/notebook`).** Three tabs (Favourites, Bookmarks, Notes) with counts. Favourites has a sort menu (newest, oldest, A to Z, muṣḥaf order) and shows each verse's first words in Arabic. Bookmarks puts the automatic "Last listened" recitation bookmark (`recitation.v1`) above the learner's own bookmarks, which open `/lire/:n?v=<verse>`. Notes has an instant search. In the reader, verse cards end with three tool keys (star, ribbon, pencil; pressed = Emerald Mist with an emerald icon); in passage mode, tapping a verse selects it and a floating bar (same place as the mini-player) offers the same tools plus Play from here. Notes open in a bottom sheet and show under their verse. Tajwīd cards get the star too.
- **Daily target and reminder.** On Progress (`#target`) and Profile: Off, 5, 10, 20 and Custom pills, an 88px ring, and the reminder switch with a time field. A verse counts when it stays on screen for its dwell time (about a third of a second a word, 2 to 15 s) or is heard to the end, once a day. The reader header and the Home page show a small ring ("4 of 10 today"). The reminder is an in-app banner at the top of the page, plus a notification only while the app runs; the UI says so plainly.
- **Share Iqra Harf.** The one branded card: the logo's emerald (`--brand-*` tokens per mode), the logo, a faint gold diamond, the address, and Share (system sheet) or Copy link with a spoken confirmation. On Home, Progress and Profile.
- **Support (`/support`, alias `/aide`) and Terms (`/terms`, alias `/conditions`).** FAQ as native `details` disclosures; contact form with honeypot. Terms is a long read with a contents list. Both linked in the footer next to About.
- **Progress (`/progres`).** Stat tiles (lessons done with a ring, streak, average score), the 12-week activity grid, and export, import and sync restyled with the same behaviour.

## References

From Mobbin, 2026-11-30. What we take, and what we leave out.

- **Lesson path:** [Noom course map](https://mobbin.com/screens/3ef3dce1-8f8e-416b-b8c2-5d52d177fe26) (paper background, serif titles, one line, labels beside nodes) and [Bloom](https://mobbin.com/screens/a0fdac30-b299-4cea-9cbc-56148bf0956f) (check circles on a dashed line, sticky Continue).
- **Current node with a ring:** [Mimo](https://mobbin.com/screens/27a887e2-e968-4117-997f-4ce126f12fef).
- **Pressable keys:** [Vocabulary](https://mobbin.com/screens/311c468b-568a-4f31-bec8-0f1d664176e5), hard-edged keys on cream with a serif face.
- **Answer feedback:** [Nibble](https://mobbin.com/screens/93499943-b5af-4860-a9b2-23740d190ccd) (explanation inside the right answer, pinned Continue) and [Quizlet](https://mobbin.com/screens/4f303c97-3a12-49ee-83ab-97254c04e17b) (outlined right answer after a wrong pick, a kind line of text).
- **Streak, review and lesson progress (2026-11-30):** [Vocabulary streak](https://mobbin.com/screens/ab8cfc23-fe79-4778-84ee-ddc2895aab55) and [Alan](https://mobbin.com/screens/e68cf229-ca9d-4d77-8a6a-929c2dd51d78) (a short strip of days instead of a big number alone), [Speak](https://mobbin.com/screens/ec44aa50-c4f6-49c3-a00f-191212e37576) (longest streak as a record), [Speak review](https://mobbin.com/screens/30a55b96-fad7-41ce-aaf8-b545c10b6c39) and [Mimo](https://mobbin.com/screens/0fc493a3-6e4a-4571-ad2c-28e0cbce2908) (one review card with its size and time), [Quizlet](https://mobbin.com/screens/439e68be-eb63-4fb8-985a-ab27b24e3ff2) (learning, still learning, mastered), [Speak lesson](https://mobbin.com/screens/c2b4ca84-c875-4618-b165-2576bee6b2fe) (a segmented lesson bar). Left out: flames, streak freezes, "don't lose your streak" pressure, XP and leaderboards.
- **Left out on purpose:** mascots, confetti, coins, hearts and locks, as in [Duolingo](https://mobbin.com/screens/2656db04-1eb5-4568-9e7d-132256423855) and [Alan](https://mobbin.com/screens/0beb6ddd-93bb-49de-bb61-ce71c2017e76).
