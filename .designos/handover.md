# Handover: Iqra Harf

Written 2026-12-10T00:51:52+00:00. Read this, then AGENTS.md, then .designos/instructions.md. Everything below is in the project files; you do not need the previous chat.

## Where things stand

- Mode **improve**, surface persuade, platforms web
- Stage **verify** (workflow: intake → assess → research → explore → decide → implement → verify → handover)
- Acceptance: 4/4 met
- Decisions in force: 8; references: 0; critiques: 0
- Last audit `20261210-085040-460335-verify`: **EXCEPTIONS**, 0 errors, 0 warnings, generic score 4/100
- Complete: **no**
- Visual review (web): reviewed; agent-self-review by Claude (pilot thread)
  - web: exceptions (20261210-085040-460335-verify); The latest web audit has 2 waived findings. Resolve them for a clean pass.

## Brief

- product: Iqra Harf: a free web app (PWA) that teaches adults and young people to read the Qur'an letter by letter, with tajwid, in French and English
- audience: French and English readers who cannot read Arabic yet, mostly on phones, in short sessions at home, often without a teacher
- goal: A first-time visitor understands what Iqra Harf is within one screen and starts the first lesson
- tone: Warm, calm, respectful of the Qur'anic text, plain and human; no hype
- language: fr,en
- Stack: vite, react

## Next steps

1. Research references for the main journey (Mobbin or supplied) and record why they fit.
2. Fix the 0 errors and 0 warnings from 20261210-085040-460335-verify, then re-run the audit.

## Decisions in force

- `project.mode`: Work mode is 'improve' for platforms web.: Recorded at intake.
- `hero.imagery`: Replace the flat white hero card with a warm generated still life (pointed-arch window at dawn, wooden writing desk, blank cream sheet, reed pen and inkwell), split into layers. The real word اقرأ stays as live text in Scheherazade New, in front, never baked into the image.: The baseline hero is a plain card with a faint glow; Papa wants warm, bright colour and asked to use the image and layer features where they suit. A writing desk and qalam say 'letter by letter' without depicting scripture.
- `hero.no-arabic-in-images`: Generated images contain no Arabic letters, calligraphy, books or mushaf pages; any Arabic on screen is set as live text from the font.: Product principle 1: Qur'anic text is verbatim and never decorative. Image models garble Arabic and a fake mushaf page would be disrespectful and wrong.
- `motion.hero`: Parallax layers (motion.parallax-layers) on the home hero only: three layers, far 0.2x to near 1x, transform only, at most 12px of travel at 390px, inside prefers-reduced-motion: no-preference. The still composite is the reduced-motion state.: Persuade surface, one authored moment. Lesson and reading screens stay still (operate/read).
- `a11y.tap-targets`: Skip link, brand link and footer links get a 44x44px minimum hit area.: Baseline audit RUN002: four tap targets under 44px at 390px.
- `surface.glass`: Keep backdrop blur only on the top bar and its sticky sub-headers; the five other sticky bars and floating players become solid surfaces of the same colour.: Baseline audit AIP005: five blurred surfaces. At 92-96% opacity the blur added almost nothing visible.
- `asset.home-hero`: Generated 'home-hero' with gemini (gemini-nano-banana-3).: Prompt: Warm, bright still life photograph for the home page of a Qur'an reading course. A tall pointed-arch window (like the arch in the reference icon) lets soft golden dawn light into a calm room with warm cream plaster walls. In front of the window, a simple wooden writing desk. On the desk: one blank c
- `asset.home-hero-layers`: Split 'assets/ast-689050fc/image.png' into 3 layers (cream wall and pointed-arch window with dawn light, wooden desk with the blank sheet of paper, reed pen and emerald inkwell) with gemini (gemini-nano-banana-3).: Layer 0 is the opaque background; the rest are transparent and stack back to front. Use them for parallax depth or text behind a foreground layer (layered-motion playbook).

## Acceptance criteria

- AC01 [met] (audit) Web audit at 390, 768 and 1280 passes with 0 errors and 0 warnings · evidence: verify run 20261210-085040-460335-verify (0 errors, 0 warnings; runtime 390/768/1280 in Chromium) plus the runtime checks recorded earlier
- AC02 [met] (runtime) Home hero shows the image, title and Start button above the fold at 390x844 in FR and EN · evidence: verify run 20261210-085040-460335-verify (0 errors, 0 warnings; runtime 390/768/1280 in Chromium) plus the runtime checks recorded earlier
- AC03 [met] (runtime) Hero motion stops under prefers-reduced-motion and the page has no sideways scroll at 390 · evidence: verify run 20261210-085040-460335-verify (0 errors, 0 warnings; runtime 390/768/1280 in Chromium) plus the runtime checks recorded earlier
- AC04 [met] (audit) npm test and npm run build pass · evidence: verify run 20261210-085040-460335-verify (0 errors, 0 warnings; runtime 390/768/1280 in Chromium) plus the runtime checks recorded earlier

## Evidence runs

- .designos/evidence/20261210-083900-386895-before/report.md
- .designos/evidence/20261210-084203-442868-before/report.md
- .designos/evidence/20261210-084837-765621-after/report.md
- .designos/evidence/20261210-084942-375684-verify/report.md
- .designos/evidence/20261210-085040-460335-verify/report.md
