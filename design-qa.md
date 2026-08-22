# Design QA — Reflink Quiet Editorial

- Source visual truth: saved Product Design template `Reflink Quiet Editorial`
- Source pixels: `1487 × 1058`; normalized desktop crop: `qa/reference-desktop-16x9.png`, `1280 × 720`
- Implementation desktop: `qa/implementation-desktop-catalog-99.png`, CSS viewport and pixels `1280 × 720`, density `1×`
- Side-by-side comparison: `qa/comparison-catalog-99.png`; normalized source on the left, implementation on the right
- Referral state: `qa/implementation-referrals-unavailable.png`, CSS viewport and pixels `1280 × 720`, density `1×`
- Mobile student state: `qa/implementation-mobile-students-99.png`, CSS viewport and pixels `390 × 844`, density `1×`
- Mobile referral state: `qa/implementation-mobile-referrals-unavailable.png`, CSS viewport and pixels `390 × 844`, density `1×`
- Historical image comparison state: local fallback; all categories; Notion Plus expanded; 61 student offers and 38 unavailable referrals
- Current live verification state: local fallback at `1280 × 720` and `390 × 844`; 92 student offers and 38 unavailable referrals

## Findings

- No actionable P0, P1 or P2 visual difference remains.
- Fonts and typography: DM Serif Display and Manrope preserve the reference hierarchy. The longer production copy wraps cleanly on desktop and mobile; unavailable labels remain readable at the intentionally reduced contrast.
- Spacing and layout rhythm: the centered segmented switch, editorial hero, toolbar and grouped list keep the template's structure. The search and free-only controls intentionally add one compact row of functional density without changing the visual system.
- Colors and tokens: warm paper, cobalt active state, green free state and fine gray separators remain consistent. The new unavailable state is uniformly grayscale and lower contrast, with no accidental blue hover or active treatment.
- Image and asset fidelity: the retained haze asset remains sharp and correctly cropped. Brand and generic symbols come from the installed icon libraries; no placeholder, emoji, handcrafted SVG or CSS drawing was introduced.
- Copy and content: the current live counts show `92 ofert` and `38 ofert`; the referral disclosure accurately says that gray cards are non-clickable and do not lead to program pages.

## Full-view comparison evidence

- The combined comparison confirms the same visual order as the source: wordmark and centered mode switch, serif headline, controls, then the bordered list with a cobalt open-state rule.
- The implementation intentionally uses a denser toolbar than the concept to support a 130-record catalog. This does not materially change above-the-fold proportions or hierarchy.
- Current desktop has no horizontal overflow: `innerWidth = scrollWidth = 1440`.
- Current mobile student and referral states have no horizontal overflow: `innerWidth = scrollWidth = 390` at the required `390 × 844` viewport.

## Focused region evidence

- `qa/implementation-referrals-unavailable.png` verifies the new product-critical state: every row shares the same gray surface, muted icon, `Niedostępne` label and absence of a caret or open-state rule.
- `qa/implementation-mobile-referrals-unavailable.png` verifies that long names truncate without pushing the status beyond the card boundary.
- A separate crop was unnecessary because typography, icons, labels and separators are readable at the captured 1× desktop and mobile sizes.

## Interaction and accessibility evidence

- Local page loaded with meaningful content and no Vite overlay; browser console contained `0` warnings and `0` errors.
- Desktop referral panel: `38` rows, `38` unavailable rows, `0` buttons, `0` links, `0` tab stops and `0` detail panels.
- Mobile referral panel: `38` unavailable rows, `0` buttons and `0` links.
- `Cyberbezpieczeństwo` returned `5` student rows; po połączeniu z `Tylko bezpłatne` pozostały `2` poprawne wyniki.
- Wszystkie `31` wartości kategorii zostały wybrane kolejno w interfejsie; każda zwróciła co najmniej jeden rekord.
- `Tylko bezpłatne` returned `46` student rows and exactly `46` green free benefit labels on desktop and mobile.
- Searching for `Google AI` returned one expanded row. Its CTA points to `https://one.google.com/ai-student`, while the separate source link points to the official Google Help article.
- Dodatkowe wyszukiwania Obsidian, LOT + Flyla i Doppler zwróciły po jednym rozwiniętym wierszu; CTA i link źródłowy odpowiadały URL zapisanym w danych.
- Student rows retain semantic buttons and accordions; referral rows without an owner URL are semantic articles only.

## Comparison history

- Previous 48-record implementation: passed with no P0/P1/P2 findings.
- Current 130-record pass: no P0/P1/P2 issue was found. An apparent zero-result category state was traced to the intentionally combined search and category filters; a clean-state rerun returned all 5 security offers.
- The first SSR unit-test harness attempted to open a WebSocket despite passing assertions. It was replaced with a listener-free one-shot SSR build and covered by `SPEC.md` invariant V13; the clean rerun passed.

## Residual verification boundary

- Supabase Cloud is not connected, so remote RLS and live database reads remain unverified. Migration constraints, generated 130-row seed, repository mapper and local fallback are tested.
- No personal owner URL was supplied. Consequently all 38 referral programs correctly remain unavailable and non-clickable.
- Vercel was not deployed; its dedicated production build remains verified locally. GitHub Pages has a separate tested build and deployment workflow.

final result: passed
