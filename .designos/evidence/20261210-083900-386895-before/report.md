# Audit: before

**Verdict: FAIL** (fail) · 1 errors · 5 warnings · 2 info · 0 waived

Ran 2026-12-10T00:39:20+00:00 on web. Generic-pattern score 12/100 (distinct).

PASS needs 0 errors, 0 warnings and every required gate passed. OPEN means nothing failed but a required check could not run. A pass that relies on waived errors or warnings is EXCEPTIONS, not a clean PASS.

Checked revision: Git 3d2ef63a6893 with uncommitted changes, content hash 286472b2420c over 591 files. Artefact hashes are in evidence.json.

Platform coverage: web not covered

## Gates

| Gate | Platform | Kind | Status | Errors | Warnings | Note |
|---|---|---|---|---|---|---|
| ai-patterns | all | automated | **FAIL** | 0 | 1 | 81 files scanned |
| web-static | web | automated | **FAIL** | 0 | 4 | 2 pages checked |
| web-build | web | automated | **PASS** | 0 | 0 | npm run build |
| web-runtime | web | runtime | **OPEN** | 0 | 0 | Playwright is not installed. Run `npm i -D playwright && npx playwright install chromium` in the app or set DESIGNOS_PLAYWRIGHT. |
| unit-tests | web | automated | **FAIL** | 1 | 0 | npm test |
| impeccable-detect (optional) | web | automated | **SKIPPED** | 0 | 0 | Impeccable CLI not found (optional; set IMPECCABLE_BIN) |

## Findings

- **error** `EXIT` (unit-tests, automated)   
  `npm test` exited 1
  Evidence: `{\n  --br…
    195|     const get = (name: string) => block.match(new RegExp(`--${name}: (…
       |                                        `
- **warning** `AIP005` (ai-patterns, automated) src/styles.css:885  
  decorative glass: Frosted glass panels used everywhere are a generator habit.
  Evidence: `5 blurred surfaces`
  Fix: Keep blur for one specific effect (a sticky header over imagery); use solid surfaces elsewhere.
- **warning** `WEB005` (web-static, automated) design/logo/2026-12-01_logo-concepts_v1.html:1  
  No meta description.
  Fix: Add a one-sentence description of the page.
- **warning** `WEB071` (web-static, automated) design/logo/2026-12-01_logo-concepts_v1.html:30  
  Text set at 11px is too small to read.
  Fix: Use 12px minimum; 16px for body text.
- **warning** `WEB040` (web-static, automated) index.html:1  
  Page has 0 <h1> elements; expected one.
  Fix: Use exactly one h1 that names the page.
- **warning** `WEB060` (web-static, automated) index.html:1  
  No <main> landmark.
  Fix: Wrap the primary content in <main>.
- **info** `AIP014` (ai-patterns, automated) src/styles.css  
  too many accent hues: Five or more saturated hues means no colour strategy.
  Evidence: `8 distinct saturated hue bands`
  Fix: One accent, one or two semantic colours, neutrals tinted from the brand hue.
- **info** `WEB090` (layered-motion, automated) design/logo/2026-12-01_logo-concepts_v1.html:139  
  The hero is a plain block with no image, with no depth or motion.
  Evidence: `<section concept a>`
  Fix: Split the hero image into layers (designos image unstack) and give them depth: parallax layers, the headline behind a foreground layer, or one scroll-driven reveal (playbooks/layered-motion.md). Keep a static composite for reduced motion.
