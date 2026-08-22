import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { build } from "vite";
import react from "@vitejs/plugin-react";

const temporaryBuild = await mkdtemp(path.join(process.cwd(), "tests", ".vite-ui-"));
await build({
  configFile: false,
  plugins: [react()],
  logLevel: "silent",
  build: {
    ssr: "tests/fixtures/referral-ui-entry.jsx",
    outDir: temporaryBuild,
    emptyOutDir: true,
    rollupOptions: { output: { entryFileNames: "entry.mjs" } },
  },
});
const {
  OfferRow,
  buildVisibleOfferGroups,
  countVisibleOffers,
  isGithubPackBenefit,
  reconcileOpenOfferId,
} = await import(
  pathToFileURL(path.join(temporaryBuild, "entry.mjs")).href
);

test.after(async () => {
  await rm(temporaryBuild, { recursive: true, force: true });
});

const baseReferral = {
  id: "test-referral",
  kind: "referral",
  name: "Test Partner",
  category: "Test",
  benefitLabel: "NIEDOSTĘPNE",
  iconKey: "tag",
  iconTone: "default",
  title: "Testowy program",
  description: "Opis testowy",
  durationText: "bez terminu",
  conditionsText: "warunek testowy",
  benefitText: "10 zł dla użytkownika",
  ownerBenefitText: "20 zł dla właściciela",
  region: "Polska",
  sourceUrl: "https://partner.example/program",
  setupInstructions: "Pobierz własny link.",
  affiliate: true,
  verifiedAt: "2026-08-22",
};

test("unavailable referral renders one gray non-interactive row", () => {
  const html = renderToStaticMarkup(
    createElement(OfferRow, {
      offer: {
        ...baseReferral,
        destinationUrl: "",
        destinationType: null,
        status: "unavailable",
        configured: false,
      },
      isOpen: false,
    }),
  );

  assert.match(html, /offer-row--unavailable/);
  assert.match(html, /Niedostępne/);
  assert.doesNotMatch(html, /<button/);
  assert.doesNotMatch(html, /<a /);
  assert.doesNotMatch(html, /tabindex=/i);
  assert.doesNotMatch(html, /aria-expanded=/i);
  assert.doesNotMatch(html, /offer-details/);
});

test("active owner referral renders exact sponsored link and disclosure", () => {
  const destinationUrl = "https://partner.example/ref/owner-123";
  const html = renderToStaticMarkup(
    createElement(OfferRow, {
      offer: {
        ...baseReferral,
        benefitLabel: "20 ZŁ",
        destinationUrl,
        destinationType: "personalized_referral",
        status: "active",
        configured: true,
      },
      isOpen: true,
      onToggle: () => {},
    }),
  );

  assert.match(html, /Materiał reklamowy/);
  assert.match(html, /20 zł dla właściciela/);
  assert.match(html, new RegExp(`href="${destinationUrl}"`));
  assert.match(html, /rel="noopener noreferrer sponsored"/);
  assert.doesNotMatch(html, /href="https:\/\/partner\.example\/program"/);
});

test("conditional Polish student offer is labelled and asks for a recheck", () => {
  const destinationUrl = "https://www.studentbeans.com/student-discount/pl/example";
  const html = renderToStaticMarkup(
    createElement(OfferRow, {
      offer: {
        id: "conditional-student",
        kind: "student",
        name: "Oferta warunkowa",
        category: "Zakupy",
        benefitLabel: "-10%",
        iconKey: "shopping",
        iconTone: "default",
        title: "Oferta najpewniej dostępna w Polsce",
        description: "Opis testowy",
        durationText: "zgodnie z bieżącą edycją",
        conditionsText: "weryfikacja na koncie",
        benefitText: "10% na kwalifikujące się produkty",
        region: "Polska przez Student Beans",
        sourceUrl: destinationUrl,
        destinationUrl,
        destinationType: "program_page",
        status: "conditional",
        verificationResult: "conditional",
        verifiedAt: "2026-08-22",
      },
      isOpen: true,
      onToggle: () => {},
    }),
  );

  assert.match(html, /Do weryfikacji/);
  assert.match(html, /Najpewniej działa w Polsce/);
  assert.match(html, /Sprawdź dostępność/);
  assert.doesNotMatch(html, /Otwórz oficjalną ofertę/);
  assert.doesNotMatch(html, />Oficjalne źródło</);
});

test("closed accordion remains closed while visible offers stay unchanged", () => {
  const visibleOffers = [{ id: "first" }, { id: "second" }];

  assert.equal(reconcileOpenOfferId(null, visibleOffers), null);
  assert.equal(reconcileOpenOfferId("second", visibleOffers), "second");
  assert.equal(reconcileOpenOfferId("removed", visibleOffers), "first");
  assert.equal(reconcileOpenOfferId("removed", []), null);
});

test("GitHub Pack benefits render only inside their parent and remain searchable", () => {
  const parent = {
    id: "github-student-pack",
    kind: "student",
    name: "GitHub Student Pack",
    category: "Programowanie",
    title: "Pakiet GitHub",
    description: "Pakiet dla studentów",
    region: "Globalnie",
    tags: ["github"],
    isFree: true,
  };
  const heroku = {
    ...parent,
    id: "github-heroku",
    name: "Heroku for GitHub Students",
    category: "Chmura",
    title: "Kredyt Heroku",
  };
  const datacamp = {
    ...parent,
    id: "github-datacamp",
    name: "DataCamp",
    category: "Kursy IT",
    title: "Kursy DataCamp",
  };
  const spotify = {
    ...parent,
    id: "spotify-student",
    name: "Spotify Student",
    category: "Muzyka",
  };

  assert.equal(isGithubPackBenefit(parent), false);
  assert.equal(isGithubPackBenefit(heroku), true);

  const grouped = buildVisibleOfferGroups([parent, heroku, datacamp, spotify]);
  assert.deepEqual(grouped.map((offer) => offer.id), ["github-student-pack", "spotify-student"]);
  assert.deepEqual(grouped[0].packBenefits.map((offer) => offer.id), ["github-heroku", "github-datacamp"]);
  assert.equal(countVisibleOffers(grouped), 4);

  const searched = buildVisibleOfferGroups([parent, heroku, datacamp, spotify], {
    query: "Heroku",
  });
  assert.deepEqual(searched.map((offer) => offer.id), ["github-student-pack"]);
  assert.deepEqual(searched[0].packBenefits.map((offer) => offer.id), ["github-heroku"]);

  const categorized = buildVisibleOfferGroups([parent, heroku, datacamp, spotify], {
    category: "Kursy IT",
  });
  assert.deepEqual(categorized.map((offer) => offer.id), ["github-student-pack"]);
  assert.deepEqual(categorized[0].packBenefits.map((offer) => offer.id), ["github-datacamp"]);
});

test("expanded GitHub Student Pack renders its nested benefits", () => {
  const benefit = {
    id: "github-heroku",
    kind: "student",
    name: "Heroku for GitHub Students",
    category: "Chmura",
    title: "Kredyt Heroku",
    benefitLabel: "$13 / MIES.",
    isFree: false,
    iconKey: "heroku",
    iconTone: "heroku",
    sourceUrl: "https://education.github.com/pack",
  };
  const html = renderToStaticMarkup(
    createElement(OfferRow, {
      offer: {
        id: "github-student-pack",
        kind: "student",
        name: "GitHub Student Pack",
        category: "Programowanie",
        title: "Pakiet narzędzi",
        description: "Opis pakietu",
        durationText: "dla aktywnych studentów",
        conditionsText: "weryfikacja GitHub Education",
        benefitText: "bezpłatne benefity",
        benefitLabel: "FREE",
        isFree: true,
        iconKey: "github",
        iconTone: "github",
        region: "Globalnie",
        sourceUrl: "https://education.github.com/pack",
        destinationUrl: "https://education.github.com/pack/join",
        verifiedAt: "2026-08-22",
        packBenefits: [benefit],
      },
      isOpen: true,
      onToggle: () => {},
    }),
  );

  assert.match(html, /aria-label="Benefity GitHub Student Pack"/);
  assert.match(html, /data-github-pack-benefit/);
  assert.match(html, /Heroku for GitHub Students/);
  assert.match(html, /\$13 \/ MIES\./);
});
