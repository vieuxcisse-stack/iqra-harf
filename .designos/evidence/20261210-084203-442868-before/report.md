# Audit: before

**Verdict: FAIL** (fail) · 0 errors · 3 warnings · 1 info · 0 waived

Ran 2026-12-10T00:42:42+00:00 on web. Generic-pattern score 12/100 (distinct).

PASS needs 0 errors, 0 warnings and every required gate passed. OPEN means nothing failed but a required check could not run. A pass that relies on waived errors or warnings is EXCEPTIONS, not a clean PASS.

Checked revision: Git f31bc8eb03f7 with uncommitted changes, content hash 21b0718a3b92 over 591 files. Artefact hashes are in evidence.json.

Platform coverage: web not covered

## Gates

| Gate | Platform | Kind | Status | Errors | Warnings | Note |
|---|---|---|---|---|---|---|
| ai-patterns | all | automated | **FAIL** | 0 | 1 | 81 files scanned |
| web-static | web | automated | **PASS** | 0 | 0 | 1 pages checked |
| web-build | web | automated | **PASS** | 0 | 0 | npm run build |
| web-runtime | web | runtime | **FAIL** | 0 | 2 | 2 target(s) loaded in Chromium; 8 screenshots kept |
| unit-tests | web | automated | **PASS** | 0 | 0 | npm test |
| impeccable-detect (optional) | web | automated | **SKIPPED** | 0 | 0 | Impeccable CLI not found (optional; set IMPECCABLE_BIN) |

## Findings

- **warning** `AIP005` (ai-patterns, automated) src/styles.css:885  
  decorative glass: Frosted glass panels used everywhere are a generator habit.
  Evidence: `5 blurred surfaces`
  Fix: Keep blur for one specific effect (a sticky header over imagery); use solid surfaces elsewhere.
- **warning** `RUN002` (browser, runtime) http://127.0.0.1:4310/  
  4 tap targets under 44x44px at 390px.
  Evidence: `a "Skip to content" 145x43; a "Iqra Harf" 140x32; a "About" 40x44; a "Terms" 41x44`
- **warning** `RUN002` (browser, runtime) http://127.0.0.1:4310/lecons  
  4 tap targets under 44x44px at 390px.
  Evidence: `a "Skip to content" 145x43; a "Iqra Harf" 140x32; a "About" 40x44; a "Terms" 41x44`
- **info** `AIP014` (ai-patterns, automated) src/styles.css  
  too many accent hues: Five or more saturated hues means no colour strategy.
  Evidence: `8 distinct saturated hue bands`
  Fix: One accent, one or two semantic colours, neutrals tinted from the brand hue.

## Screenshots

- before-web-0-1280.png
- before-web-0-390-scrolled.png
- before-web-0-390.png
- before-web-0-768.png
- before-web-1-1280.png
- before-web-1-390-scrolled.png
- before-web-1-390.png
- before-web-1-768.png
