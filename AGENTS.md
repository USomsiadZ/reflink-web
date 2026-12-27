# Prototype Instructions

Run the local server yourself and open the preview in the browser available to this environment. Do not give the user server-start instructions when you can run it.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

Build app UI in `src/`. Keep `.openai/hosting.json`, `worker/index.js`, `scripts/prepare-sites-build.mjs`, and `tests/sites-worker.test.mjs` intact so the same local prototype can be handed to Sites. Before a Sites handoff, run `npm run build` and `npm run test:sites`; the build must leave `dist/client/index.html`, `dist/server/index.js`, and `dist/.openai/hosting.json`.

## Product direction

- The selected visual source is the saved Product Design template `Reflink Quiet Editorial`.
- Preserve its warm off-white canvas, editorial serif headline, restrained cobalt interaction color, green `FREE` value, grouped offer list, fine separators, and generous whitespace.
- Hero pokazuje kicker i nagłówek bez opisowego akapitu pod nagłówkiem w obu zakładkach.
- Rekord `GitHub Student Pack` jest jedynym głównym wierszem dla benefitów pakietu; jego składniki są widoczne dopiero wewnątrz rozwiniętego wiersza.
- Legitymacja studencka jest dokumentem kwalifikującym, nie ofertą; nie publikuj jej jako osobnej karty katalogu.
- The product is a responsive single-page experience. The centered `Zniżki studenckie / Reflinki` switch changes content in place; promotion rows expand to show description, duration, conditions, benefit, and CTA.
- Referral links must always carry a plain-language affiliate disclosure.
- The catalog was last re-verified on 2026-12-27; rows that could not be re-confirmed keep their 2026-08-22 date in `getVerifiedAt`. Never add a price, percentage, deadline, or eligibility claim without an official source and a fresh `last_verified_at` date.
- Offers listed on the Polish Student Beans or UNiDAYS storefront may be included when they are highly likely to work in Poland, but only with `conditional` status, a visible `Do weryfikacji` marker, a recheck warning, and wording that does not present the aggregator as a first-party brand confirmation.
- Keep the student catalog focused on digital products, online services, brand purchases, and nationwide or international travel. Do not publish local cinema, museum, theatre, venue, or municipal-transit tickets that require a physical local visit.
- Keep the top-left area visually empty; do not render the `reflink.` wordmark in the page header. Preserve the centered mode switch and right-aligned trust note.
- Local data in `src/data/offers.js` is the offline fallback and seed source. Supabase Cloud is read-only from the browser through its publishable key and RLS; never expose a service-role key.
- Referral records ship only with official program pages. A user-owned URL may be marked `personalized_referral` only after it is supplied and its account-specific terms are checked. Keep the visible `Materiał reklamowy` disclosure and `rel="sponsored"` behavior.
- Vercel uses `npm run build:vercel` and `dist-vercel`; keep the separate Sites build and protected files intact.
