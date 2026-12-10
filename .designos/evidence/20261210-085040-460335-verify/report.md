# Audit: verify

**Verdict: EXCEPTIONS** (exceptions remain) · 0 errors · 0 warnings · 2 info · 2 waived

Ran 2026-12-10T00:51:24+00:00 on web. Generic-pattern score 4/100 (distinct).

PASS needs 0 errors, 0 warnings and every required gate passed. OPEN means nothing failed but a required check could not run. A pass that relies on waived errors or warnings is EXCEPTIONS, not a clean PASS.

Checked revision: Git ada371d06005, content hash c032478326d0 over 598 files. Artefact hashes are in evidence.json.

Platform coverage: web covered

## Gates

| Gate | Platform | Kind | Status | Errors | Warnings | Note |
|---|---|---|---|---|---|---|
| ai-patterns | all | automated | **PASS** | 0 | 0 | 81 files scanned |
| web-static | web | automated | **PASS** | 0 | 0 | 1 pages checked |
| web-build | web | automated | **PASS** | 0 | 0 | npm run build |
| web-runtime | web | runtime | **PASS** | 0 | 0 | 2 target(s) loaded in Chromium; 8 screenshots kept |
| assets | web | automated | **PASS** | 0 | 0 | 2 generated assets checked; see assets-report.json |
| unit-tests | web | automated | **PASS** | 0 | 0 | npm test |
| impeccable-detect (optional) | web | automated | **SKIPPED** | 0 | 0 | Impeccable CLI not found (optional; set IMPECCABLE_BIN) |

## Findings

- **info** `AIP014` (ai-patterns, automated) src/styles.css  
  too many accent hues: Five or more saturated hues means no colour strategy.
  Evidence: `8 distinct saturated hue bands`
  Fix: One accent, one or two semantic colours, neutrals tinted from the brand hue.
- **info** `ASSET090` (assets, self-review) packets/assets-identity-review.md  
  2 asset/reference pair(s) need a visual identity review (same character, product, outfit details).
  Fix: Look at each pair and score the imagery dimension in the next critique (designos critique).
- **warning** `ASSET020` (assets, automated) assets/ast-689050fc/image.png · WAIVED: The only reference passed to the image model was the app icon (public/icons/icon-512.png), used for the pointed-arch shape and the emerald and gold palette, not as an identity to match. A colour-histogram comparison between a flat icon and a photograph will always be low. Palette fit is checked separately (ASSET010) and passed. Design OS has no way yet to mark a reference as style-only; reported as an OS finding on 2026-12-10.  
  home-hero no longer looks like its references (colour similarity 0.05, needs 0.35).
  Evidence: `public/icons/icon-512.png`
  Fix: Regenerate with the references attached, or with the model that made the rest of the set.
- **warning** `ASSET020` (assets, automated) assets/ast-cc895186/layer-0.png · WAIVED: The only reference passed to the image model was the app icon (public/icons/icon-512.png), used for the pointed-arch shape and the emerald and gold palette, not as an identity to match. A colour-histogram comparison between a flat icon and a photograph will always be low. Palette fit is checked separately (ASSET010) and passed. Design OS has no way yet to mark a reference as style-only; reported as an OS finding on 2026-12-10.  
  home-hero-layers no longer looks like its references (colour similarity 0.05, needs 0.35).
  Evidence: `public/icons/icon-512.png`
  Fix: Regenerate with the references attached, or with the model that made the rest of the set.

## Screenshots

- verify-web-0-1280.png
- verify-web-0-390-scrolled.png
- verify-web-0-390.png
- verify-web-0-768.png
- verify-web-1-1280.png
- verify-web-1-390-scrolled.png
- verify-web-1-390.png
- verify-web-1-768.png
