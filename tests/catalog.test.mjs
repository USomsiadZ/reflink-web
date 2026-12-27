import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  LOCAL_OFFERS,
  OFFER_RESEARCH_EXCLUSIONS,
  PREVIOUS_VERIFIED_ON,
  VERIFIED_ON,
} from "../src/data/offers.js";
import { isOfferCurrent, isOwnerReferralAvailable } from "../src/lib/offersAvailability.js";
import { hasSupabaseConfig, loadOffers } from "../src/lib/offersRepository.js";

test("catalog contains a broad student and referral selection", () => {
  const students = LOCAL_OFFERS.filter((offer) => offer.kind === "student");
  const referrals = LOCAL_OFFERS.filter((offer) => offer.kind === "referral");

  assert.ok(students.length >= 100, `expected at least 100 student offers, got ${students.length}`);
  assert.ok(referrals.length >= 30, `expected at least 30 referral programs, got ${referrals.length}`);
});

test("header keeps the top-left area empty without the reflink wordmark", () => {
  const appSource = readFileSync(new URL("../src/App.jsx", import.meta.url), "utf8");

  assert.doesNotMatch(appSource, /className="wordmark"/);
  assert.doesNotMatch(appSource, /reflink\. — strona główna/);
  assert.match(appSource, /className="topbar-spacer" aria-hidden="true"/);
});

test("app images respect the deployment base path", () => {
  const appSource = readFileSync(new URL("../src/App.jsx", import.meta.url), "utf8");

  assert.doesNotMatch(appSource, /src="\/assets\//, "root paths break under /reflink-web/ on GitHub Pages");
  assert.match(appSource, /import\.meta\.env\.BASE_URL\}assets\/quiet-editorial-haze\.png/);
});

test("student catalog includes the verified 2026 expansion and reactivated programs", () => {
  const ids = new Set(
    LOCAL_OFFERS.filter((offer) => offer.kind === "student").map((offer) => offer.id),
  );
  const required = [
    "figma-education",
    "ableton-education",
    "samsung-student",
    "perplexity-education-pro",
    "google-ai-student",
    "obsidian-education",
    "codecademy-pro-student",
    "htb-academy-student",
    "tryhackme-student",
    "letsdefend-student",
    "onshape-education",
    "maxon-one-student",
    "lot-flyla-student",
    "github-sentry",
    "github-doppler",
    "nike-student",
    "xiaomi-student-poland",
    "puma-student-poland",
    "ispot-education-student",
    "cortland-education-student",
    "bookbeat-student-poland",
    "storytel-student-poland",
    "flixbus-student-disability-poland",
    "huawei-student-poland",
    "oneplus-education-poland",
    "corsair-student-poland",
    "acer-education-poland",
    "asus-education-poland",
    "hp-student-store-poland",
    "github-bootdev",
    "github-tower",
    "github-requestly",
    "microsoft-365-personal-student",
    "bulk-student-poland",
    "emp-student-beans-poland",
    "kinguin-student-beans-poland",
    "douglas-student-beans-poland",
    "huel-student-beans-poland",
    "vans-student-beans-poland",
    "mondly-student-beans-poland",
    "regatta-student-beans-poland",
    "adidas-student-beans-poland",
    "logitech-student-beans-poland",
    "squarespace-student-beans-poland",
  ];

  for (const id of required) {
    assert.ok(ids.has(id), `${id} should be present after official verification`);
  }
});

test("student catalog excludes general-free, duplicate and aggregator-only rows", () => {
  const ids = new Set(LOCAL_OFFERS.map((offer) => offer.id));
  const rejected = [
    "cursor-students",
    "aws-educate",
    "tableau-public",
    "github-pages",
    "vscode-coding-packs",
    "google-skills-students",
    "booking-isic",
    "douglas-isic",
    "wolt-isic",
    "travello-isic",
    "polish-student-card",
    "transport-gzm-student",
    "transport-krakow-student",
    "transport-poznan-student",
    "msn-warsaw-student",
    "teatr-wielki-student",
    "cinema-city-student",
    "stacja-muzeum-student",
    "miro-education",
    "github-pomodone",
    "flixbus-student-beans-poland",
    "alior-polecenie-2026",
  ];

  for (const id of rejected) {
    assert.equal(ids.has(id), false, `${id} must not be published`);
  }

  assert.ok(
    OFFER_RESEARCH_EXCLUSIONS.some((item) => item.name.includes("AWS Educate")),
    "research exclusions must explain general-free removals",
  );
  assert.ok(
    OFFER_RESEARCH_EXCLUSIONS.some((item) => item.name.includes("Booking.com")),
    "research exclusions must explain aggregator-only removals",
  );
  assert.ok(
    OFFER_RESEARCH_EXCLUSIONS.some((item) => item.name === "Legitymacja studencka"),
    "research exclusions must explain why the student card is not an offer",
  );
});

test("Supabase seed retires removed and local-only rows", () => {
  const seed = readFileSync(new URL("../supabase/seed.sql", import.meta.url), "utf8");

  const retired = [
    "polish-student-card",
    "transport-gzm-student",
    "transport-krakow-student",
    "transport-poznan-student",
    "msn-warsaw-student",
    "teatr-wielki-student",
    "cinema-city-student",
    "stacja-muzeum-student",
    "miro-education",
    "github-pomodone",
    "flixbus-student-beans-poland",
    "alior-polecenie-2026",
    "lenovo-education-poland",
  ];

  for (const id of retired) {
    assert.match(seed, new RegExp(`delete from public\\.offers where slug in \\([^;]*'${id}'`, "s"));
    assert.doesNotMatch(seed, new RegExp(`"slug": "${id}"`));
  }
});

test("catalog excludes local venue tickets and municipal transit", () => {
  const localOnly = new Set([
    "transport-gzm-student",
    "transport-krakow-student",
    "transport-poznan-student",
    "msn-warsaw-student",
    "teatr-wielki-student",
    "cinema-city-student",
    "stacja-muzeum-student",
  ]);

  assert.equal(
    LOCAL_OFFERS.some((offer) => localOnly.has(offer.id)),
    false,
    "local physical-visit offers must stay out of the public catalog",
  );
  assert.ok(LOCAL_OFFERS.some((offer) => offer.id === "rail-student-51"));
  assert.ok(LOCAL_OFFERS.some((offer) => offer.id === "flixbus-student-disability-poland"));
});

test("student benefits avoid placeholder claims", () => {
  const students = LOCAL_OFFERS.filter((offer) => offer.kind === "student");
  const forbidden = /benefit według|aktualnej karty partnera|zakres opisany na aktualnej karcie/i;

  for (const offer of students) {
    assert.doesNotMatch(
      offer.benefitText,
      forbidden,
      `${offer.id} needs a concrete verified benefit instead of a placeholder`,
    );
  }
});

test("new research additions are explicitly Poland-scoped and use first-party sources", () => {
  const byId = new Map(LOCAL_OFFERS.map((offer) => [offer.id, offer]));
  const expected = {
    "nike-student": "www.nike.com/pl/",
    "xiaomi-student-poland": "www.mi.com/pl/",
    "puma-student-poland": "eu.puma.com/pl/",
    "ispot-education-student": "ispot.pl/",
    "cortland-education-student": "www.cortland.pl/",
    "bookbeat-student-poland": "support.bookbeat.com/hc/pl/",
    "storytel-student-poland": "www.storytel.com/pl/",
    "flixbus-student-disability-poland": "www.flixbus.pl/",
    "huawei-student-poland": "consumer.huawei.com/pl/",
    "oneplus-education-poland": "www.oneplus.com/pl/",
    "corsair-student-poland": "www.corsair.com/pl/",
    "acer-education-poland": "store.acer.com/pl-pl/",
    "asus-education-poland": "www.asus.com/pl/",
    "hp-student-store-poland": "www.hp.com/pl-pl/",
  };

  for (const [id, sourcePrefix] of Object.entries(expected)) {
    const offer = byId.get(id);
    assert.equal(offer.region.includes("Polska"), true, `${id} must be explicitly usable in Poland`);
    assert.equal(offer.sourceUrl.includes(sourcePrefix), true, `${id} needs its first-party Polish source`);
  }
});

test("likely Polish aggregator offers stay visibly conditional", () => {
  const conditional = LOCAL_OFFERS.filter(
    (offer) => offer.kind === "student" && offer.verificationResult === "conditional",
  );

  assert.equal(conditional.length, 9);
  for (const offer of conditional) {
    assert.equal(offer.status, "conditional", `${offer.id} must not be published as active`);
    assert.equal(offer.region.includes("Polska"), true, `${offer.id} must be Poland-scoped`);
    assert.equal(
      new URL(offer.sourceUrl).hostname,
      "www.studentbeans.com",
      `${offer.id} must use the Polish verification-program page`,
    );
    assert.equal(offer.destinationType, "program_page");
  }
});

test("student category and free filters have real matching records", () => {
  const students = LOCAL_OFFERS.filter((offer) => offer.kind === "student");
  const security = students.filter((offer) => offer.category === "Cyberbezpieczeństwo");
  const free = students.filter((offer) => offer.isFree);

  assert.equal(security.length, 5, "Cyberbezpieczeństwo should expose five verified offers");
  assert.ok(free.length >= 45, `expected at least 45 free offers, got ${free.length}`);
  assert.ok(
    security.some((offer) => offer.isFree),
    "combined category and free filters should retain at least one security offer",
  );
});

test("catalog identifiers and official sources are valid", () => {
  const ids = LOCAL_OFFERS.map((offer) => offer.id);
  assert.equal(new Set(ids).size, ids.length, "offer ids must be unique");

  for (const offer of LOCAL_OFFERS) {
    assert.match(offer.sourceUrl, /^https:\/\//, `${offer.id} needs an HTTPS source`);
    if (offer.kind === "student") {
      assert.match(offer.destinationUrl, /^https:\/\//, `${offer.id} needs an HTTPS destination`);
    }
    assert.ok(
      [VERIFIED_ON, PREVIOUS_VERIFIED_ON].includes(offer.verifiedAt),
      `${offer.id} needs the date of a real verification pass`,
    );
  }
});

test("local referral rows never pretend to be configured personal links", () => {
  const referrals = LOCAL_OFFERS.filter((offer) => offer.kind === "referral");

  for (const offer of referrals) {
    assert.equal(offer.affiliate, true, `${offer.id} must carry an affiliate disclosure`);
    assert.equal(offer.status, "unavailable", `${offer.id} must ship as unavailable`);
    assert.equal(offer.configured, false, `${offer.id} must ship unconfigured`);
    assert.equal(offer.destinationUrl, "", `${offer.id} must not ship an outbound URL`);
    assert.equal(offer.destinationType, null, `${offer.id} must not ship a destination type`);
    assert.ok(offer.ownerBenefitText, `${offer.id} needs an owner benefit description`);
    assert.ok(offer.setupInstructions, `${offer.id} needs setup instructions`);
    assert.equal(
      isOwnerReferralAvailable(offer, VERIFIED_ON),
      false,
      `${offer.id} must not become available without an owner link`,
    );
  }
});

test("owner referral validation requires the complete personalized link contract", () => {
  const base = {
    kind: "referral",
    affiliate: true,
    configured: true,
    destinationType: "personalized_referral",
    status: "active",
    destinationUrl: "https://partner.example/ref/owner-123",
    sourceUrl: "https://partner.example/program",
    ownerBenefitText: "10 zł dla właściciela po zatwierdzeniu transakcji",
    validUntil: "2027-03-01",
  };

  assert.equal(isOwnerReferralAvailable(base, VERIFIED_ON), true);
  assert.equal(isOwnerReferralAvailable({ ...base, configured: false }, VERIFIED_ON), false);
  assert.equal(isOwnerReferralAvailable({ ...base, destinationUrl: base.sourceUrl }, VERIFIED_ON), false);
  assert.equal(isOwnerReferralAvailable({ ...base, ownerBenefitText: "" }, VERIFIED_ON), false);
  assert.equal(isOwnerReferralAvailable({ ...base, validUntil: "2026-12-26" }, VERIFIED_ON), false);
});

test("time-limited offers are current at the research snapshot", () => {
  for (const offer of LOCAL_OFFERS.filter((item) => item.validUntil)) {
    assert.ok(
      offer.validUntil >= VERIFIED_ON,
      `${offer.id} expired before the ${VERIFIED_ON} research snapshot`,
    );
  }
});

test("repository works locally without Supabase variables", async () => {
  assert.equal(hasSupabaseConfig, false);

  const result = await loadOffers();
  assert.equal(result.source, "local");
  assert.equal(result.warning, null);
  assert.equal(result.offers.length, LOCAL_OFFERS.filter((offer) => isOfferCurrent(offer)).length);
});
