import { useDeferredValue, useEffect, useMemo, useState } from "react";
import {
  ArrowSquareOut,
  Bank,
  CalendarCheck,
  CaretDown,
  ChartBar,
  CheckCircle,
  Cloud,
  Code,
  Database,
  Info,
  MagnifyingGlass,
  Megaphone,
  MusicNotes,
  PaintBrush,
  ShieldCheck,
  ShoppingBag,
  Sparkle,
  SquaresFour,
  Tag,
  Train,
} from "@phosphor-icons/react";
import {
  Si1Password,
  SiAllegro,
  SiApple,
  SiApplemusic,
  SiAutodesk,
  SiBookingdotcom,
  SiCoursera,
  SiCursor,
  SiDatacamp,
  SiDigitalocean,
  SiFigma,
  SiGithub,
  SiGithubcopilot,
  SiGitkraken,
  SiHostinger,
  SiJetbrains,
  SiMiro,
  SiNamecheap,
  SiNordvpn,
  SiNotion,
  SiPerplexity,
  SiProton,
  SiRevolut,
  SiSamsung,
  SiSkillshare,
  SiSpotify,
  SiSurfshark,
  SiUdemy,
  SiUnity,
  SiWise,
  SiYoutube,
} from "react-icons/si";
import { VERIFIED_ON } from "./data/offers.js";
import { isOwnerReferralAvailable } from "./lib/offersAvailability.js";
import { loadOffers } from "./lib/offersRepository.js";

const MODES = {
  student: {
    label: "Zniżki studenckie",
    headline: "Studiuj więcej. Płać mniej.",
  },
  referral: {
    label: "Reflinki",
    headline: "Dobre polecenia. Jasne zasady.",
  },
};

const STATUS = {
  active: { label: "Aktywna", className: "active" },
  unavailable: { label: "Niedostępne", className: "unavailable" },
  conditional: { label: "Do weryfikacji", className: "conditional" },
};

const ICONS = {
  ableton: MusicNotes,
  allegro: SiAllegro,
  apple: SiApple,
  "apple-music": SiApplemusic,
  autodesk: SiAutodesk,
  booking: SiBookingdotcom,
  coursera: SiCoursera,
  cursor: SiCursor,
  datacamp: SiDatacamp,
  digitalocean: SiDigitalocean,
  figma: SiFigma,
  github: SiGithub,
  "github-copilot": SiGithubcopilot,
  gitkraken: SiGitkraken,
  hostinger: SiHostinger,
  jetbrains: SiJetbrains,
  miro: SiMiro,
  namecheap: SiNamecheap,
  nordvpn: SiNordvpn,
  notion: SiNotion,
  onepassword: Si1Password,
  perplexity: SiPerplexity,
  proton: SiProton,
  revolut: SiRevolut,
  samsung: SiSamsung,
  skillshare: SiSkillshare,
  spotify: SiSpotify,
  surfshark: SiSurfshark,
  udemy: SiUdemy,
  unity: SiUnity,
  wise: SiWise,
  youtube: SiYoutube,
  ai: Sparkle,
  bank: Bank,
  chart: ChartBar,
  cloud: Cloud,
  code: Code,
  creative: PaintBrush,
  database: Database,
  microsoft: SquaresFour,
  music: MusicNotes,
  shopping: ShoppingBag,
  train: Train,
  travel: Train,
  student: SquaresFour,
  shield: ShieldCheck,
  megaphone: Megaphone,
};

function normalizeSearch(value) {
  return value
    .toLocaleLowerCase("pl")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

const GITHUB_PACK_ID = "github-student-pack";

export function isGithubPackBenefit(offer) {
  return (
    offer.kind === "student" &&
    offer.id !== GITHUB_PACK_ID &&
    offer.id.startsWith("github-")
  );
}

function offerMatchesQuery(offer, normalizedQuery) {
  if (!normalizedQuery) return true;

  const haystack = normalizeSearch(
    [offer.name, offer.category, offer.title, offer.description, offer.region, ...(offer.tags ?? [])].join(" "),
  );
  return haystack.includes(normalizedQuery);
}

function offerMatchesFacets(offer, category, freeOnly) {
  if (category !== "all" && offer.category !== category) return false;
  return !freeOnly || offer.isFree;
}

export function buildVisibleOfferGroups(
  offers,
  { category = "all", query = "", freeOnly = false } = {},
) {
  const normalizedQuery = normalizeSearch(query.trim());
  const matchesAllFilters = (offer) =>
    offerMatchesFacets(offer, category, freeOnly) && offerMatchesQuery(offer, normalizedQuery);
  const pack = offers.find((offer) => offer.id === GITHUB_PACK_ID);

  if (!pack) return offers.filter(matchesAllFilters);

  const packMatchesQuery = offerMatchesQuery(pack, normalizedQuery);
  const packBenefits = offers
    .filter(isGithubPackBenefit)
    .filter((offer) => offerMatchesFacets(offer, category, freeOnly))
    .filter((offer) => packMatchesQuery || offerMatchesQuery(offer, normalizedQuery));

  return offers
    .filter((offer) => !isGithubPackBenefit(offer))
    .flatMap((offer) => {
      if (offer.id !== GITHUB_PACK_ID) return matchesAllFilters(offer) ? [offer] : [];

      const packMatches =
        offerMatchesFacets(pack, category, freeOnly) &&
        offerMatchesQuery(pack, normalizedQuery);
      if (!packMatches && packBenefits.length === 0) return [];

      return [{ ...pack, packBenefits }];
    });
}

export function countVisibleOffers(offers) {
  return offers.reduce((count, offer) => count + 1 + (offer.packBenefits?.length ?? 0), 0);
}

function formatDate(date) {
  if (!date) return "brak stałego terminu";
  const [year, month, day] = date.split("-");
  return `${day}.${month}.${year}`;
}

function pluralizeOffers(count) {
  if (count === 1) return "oferta";
  const lastTwo = count % 100;
  const last = count % 10;
  return last >= 2 && last <= 4 && !(lastTwo >= 12 && lastTwo <= 14)
    ? "oferty"
    : "ofert";
}

function pluralizeBenefits(count) {
  if (count === 1) return "benefit";
  const lastTwo = count % 100;
  const last = count % 10;
  return last >= 2 && last <= 4 && !(lastTwo >= 12 && lastTwo <= 14)
    ? "benefity"
    : "benefitów";
}

function getCtaLabel(offer) {
  if (offer.kind === "student" && offer.verificationResult === "conditional") {
    return "Sprawdź dostępność";
  }
  if (offer.kind === "student") return "Otwórz oficjalną ofertę";
  return "Skorzystaj z polecenia";
}

export function reconcileOpenOfferId(openOfferId, visibleOffers) {
  if (openOfferId === null) return null;
  if (visibleOffers.some((offer) => offer.id === openOfferId)) return openOfferId;
  return visibleOffers[0]?.id ?? null;
}

function OfferIcon({ offer }) {
  const Icon = ICONS[offer.iconKey] ?? Tag;

  return (
    <span className={`offer-icon offer-icon--${offer.iconTone ?? "default"}`} aria-hidden="true">
      <Icon size={27} />
    </span>
  );
}

function StatusPill({ status }) {
  const item = STATUS[status] ?? STATUS.conditional;
  return <span className={`status-pill status-pill--${item.className}`}>{item.label}</span>;
}

function DetailFact({ icon: Icon, label, children, positive = false }) {
  return (
    <div className="detail-fact">
      <Icon className="detail-fact__icon" size={21} aria-hidden="true" />
      <dt>{label}</dt>
      <dd className={positive ? "detail-fact__value--positive" : undefined}>{children}</dd>
    </div>
  );
}

function GitHubPackBenefits({ benefits }) {
  if (!benefits?.length) return null;

  return (
    <section className="github-pack-benefits" aria-label="Benefity GitHub Student Pack">
      <header className="github-pack-benefits__header">
        <div>
          <p>W pakiecie</p>
          <h3>Narzędzia dostępne po weryfikacji GitHub Education</h3>
        </div>
        <span>{benefits.length} {pluralizeBenefits(benefits.length)}</span>
      </header>

      <ul className="github-benefit-list">
        {benefits.map((benefit) => (
          <li className="github-benefit" data-github-pack-benefit key={benefit.id}>
            <OfferIcon offer={benefit} />
            <span className="github-benefit__copy">
              <strong>{benefit.name}</strong>
              <small>{benefit.category} · {benefit.title}</small>
            </span>
            <span className={`github-benefit__value${benefit.isFree ? " github-benefit__value--free" : ""}`}>
              {benefit.benefitLabel}
            </span>
            <a
              className="github-benefit__source"
              href={benefit.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Oficjalne źródło: ${benefit.name}`}
            >
              <ArrowSquareOut size={18} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function OfferRow({ offer, isOpen, onToggle }) {
  const referralAvailable = isOwnerReferralAvailable(offer);
  const isConditionalStudent =
    offer.kind === "student" && offer.verificationResult === "conditional";
  const isInteractive = offer.kind === "student" || referralAvailable;
  const panelId = `details-${offer.id}`;
  const rel = referralAvailable
    ? "noopener noreferrer sponsored"
    : "noopener noreferrer";

  if (!isInteractive) {
    return (
      <article
        className="offer-row offer-row--unavailable"
        aria-label={`${offer.name}: Niedostępne — brak skonfigurowanego linku właściciela`}
      >
        <div className="offer-summary offer-summary--unavailable">
          <span className="offer-identity">
            <OfferIcon offer={offer} />
            <span className="offer-name-wrap">
              <span className="offer-name">{offer.name}</span>
              <span className="offer-meta-mobile">{offer.category}</span>
            </span>
            <StatusPill status="unavailable" />
          </span>
          <span className="benefit benefit--unavailable">Niedostępne</span>
          <span className="offer-caret-placeholder" aria-hidden="true" />
        </div>
      </article>
    );
  }

  return (
    <article className={`offer-row${isOpen ? " offer-row--open" : ""}`}>
      <button
        className="offer-summary"
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={panelId}
      >
        <span className="offer-identity">
          <OfferIcon offer={offer} />
          <span className="offer-name-wrap">
            <span className="offer-name">{offer.name}</span>
            <span className="offer-meta-mobile">{offer.category}</span>
          </span>
          {offer.packBenefits?.length ? (
            <span className="badge">
              {offer.packBenefits.length} {pluralizeBenefits(offer.packBenefits.length)}
            </span>
          ) : offer.isFeatured ? (
            <span className="badge">Polecane</span>
          ) : null}
          {isConditionalStudent ? <StatusPill status="conditional" /> : null}
          {offer.kind === "referral" ? <StatusPill status={offer.status} /> : null}
        </span>

        <span className={`benefit${offer.isFree ? " benefit--free" : ""}`}>
          {offer.benefitLabel}
        </span>
        <CaretDown className="offer-caret" size={21} weight="bold" aria-hidden="true" />
      </button>

      <div id={panelId} className="offer-details-shell" aria-hidden={!isOpen}>
        <div className="offer-details-clip">
          <div className="offer-details">
            <div className="details-intro">
              <p className="details-eyebrow">
                {offer.category} <span aria-hidden="true">·</span> {offer.region}
              </p>
              <h2>{offer.title}</h2>
              <p className="details-description">{offer.description}</p>

              {isConditionalStudent ? (
                <p className="verification-note">
                  <Info size={18} aria-hidden="true" />
                  <span>
                    <strong>Najpewniej działa w Polsce.</strong> Oferta jest widoczna w polskim
                    programie weryfikacyjnym, ale firma nie potwierdziła jej bezpośrednio na
                    własnej polskiej stronie. Sprawdź dostępność i warunki na swoim koncie.
                  </span>
                </p>
              ) : null}

              {referralAvailable ? (
                <p className="affiliate-note">
                  <Info size={18} aria-hidden="true" />
                  <span>
                    <strong>Materiał reklamowy.</strong> Właściciel serwisu może otrzymać korzyść:
                    {" "}{offer.ownerBenefitText}
                  </span>
                </p>
              ) : null}

              {referralAvailable && offer.setupInstructions ? (
                <div className="setup-note">
                  <strong>Co trzeba ustawić</strong>
                  <span>{offer.setupInstructions}</span>
                </div>
              ) : null}

              <div className="details-actions">
                <a
                  className="primary-action"
                  href={offer.destinationUrl}
                  target="_blank"
                  rel={rel}
                >
                  {getCtaLabel(offer)}
                  <ArrowSquareOut size={19} weight="bold" aria-hidden="true" />
                </a>
                {offer.kind === "student" && !isConditionalStudent ? (
                  <a
                    className="source-action"
                    href={offer.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Oficjalne źródło
                    <ArrowSquareOut size={15} aria-hidden="true" />
                  </a>
                ) : null}
              </div>
            </div>

            <dl className="details-facts">
              <DetailFact icon={CalendarCheck} label="Czas trwania">
                {offer.durationText}
              </DetailFact>
              <DetailFact icon={ShieldCheck} label="Warunek">
                {offer.conditionsText}
              </DetailFact>
              {referralAvailable ? (
                <DetailFact icon={Megaphone} label="Korzyść właściciela" positive>
                  {offer.ownerBenefitText}
                </DetailFact>
              ) : null}
              <DetailFact icon={Tag} label={referralAvailable ? "Korzyść użytkownika" : "Zniżka"} positive>
                {offer.benefitText || "Brak gwarantowanej korzyści dla użytkownika"}
              </DetailFact>
              <DetailFact icon={CheckCircle} label="Weryfikacja">
                {formatDate(offer.verifiedAt)}
                {offer.validUntil ? ` · ważne do ${formatDate(offer.validUntil)}` : ""}
              </DetailFact>
            </dl>

            <GitHubPackBenefits benefits={offer.packBenefits} />
          </div>
        </div>
      </div>
    </article>
  );
}

export function App() {
  const [catalog, setCatalog] = useState({ offers: [], source: "loading", warning: null });
  const [mode, setMode] = useState("student");
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [freeOnly, setFreeOnly] = useState(false);
  const [openOfferId, setOpenOfferId] = useState(null);
  const deferredQuery = useDeferredValue(query);

  useEffect(() => {
    let cancelled = false;

    loadOffers().then((result) => {
      if (cancelled) return;
      setCatalog(result);
      setOpenOfferId(
        result.offers.find((offer) => offer.kind === "student" && offer.isFeatured)?.id ??
          result.offers.find((offer) => offer.kind === "student")?.id ??
          null,
      );
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const modeOffers = useMemo(
    () => catalog.offers.filter((offer) => offer.kind === mode),
    [catalog.offers, mode],
  );

  const categories = useMemo(
    () => [...new Set(modeOffers.map((offer) => offer.category))].sort((a, b) => a.localeCompare(b, "pl")),
    [modeOffers],
  );

  const visibleOffers = useMemo(() => {
    return buildVisibleOfferGroups(modeOffers, {
      category,
      query: deferredQuery,
      freeOnly,
    });
  }, [category, deferredQuery, freeOnly, modeOffers]);

  const visibleOfferCount = useMemo(
    () => countVisibleOffers(visibleOffers),
    [visibleOffers],
  );

  useEffect(() => {
    const nextOpenOfferId = reconcileOpenOfferId(openOfferId, visibleOffers);
    if (nextOpenOfferId !== openOfferId) setOpenOfferId(nextOpenOfferId);
  }, [openOfferId, visibleOffers]);

  function chooseMode(nextMode) {
    if (nextMode === mode) return;
    const nextOffer = catalog.offers.find((offer) => offer.kind === nextMode);
    setMode(nextMode);
    setCategory("all");
    setQuery("");
    setFreeOnly(false);
    setOpenOfferId(nextOffer?.id ?? null);
  }

  function handleModeKeyDown(event, currentMode) {
    const modeKeys = Object.keys(MODES);
    const currentIndex = modeKeys.indexOf(currentMode);
    let nextMode;

    if (event.key === "ArrowRight") nextMode = modeKeys[(currentIndex + 1) % modeKeys.length];
    if (event.key === "ArrowLeft") {
      nextMode = modeKeys[(currentIndex - 1 + modeKeys.length) % modeKeys.length];
    }
    if (event.key === "Home") nextMode = modeKeys[0];
    if (event.key === "End") nextMode = modeKeys.at(-1);
    if (!nextMode) return;

    event.preventDefault();
    chooseMode(nextMode);
    document.getElementById(`mode-tab-${nextMode}`)?.focus();
  }

  const modeContent = MODES[mode];
  const hasPersonalizedLinks = catalog.offers.some(isOwnerReferralAvailable);
  const dataSourceLabel =
    catalog.source === "supabase"
      ? "Supabase Cloud"
      : catalog.source === "loading"
        ? "Ładowanie katalogu"
        : "Sprawdzony zestaw dla Polski";

  return (
    <main className={`app-shell app-shell--${mode}`}>
      <img
        className="ambient-haze"
        src="/assets/quiet-editorial-haze.png"
        alt=""
        aria-hidden="true"
      />

      <div className="page-frame">
        <header className="topbar">
          <a className="wordmark" href="#top" aria-label="reflink. — strona główna">
            reflink.
          </a>

          <div
            className={`mode-switch mode-switch--${mode}`}
            role="tablist"
            aria-label="Rodzaj ofert"
          >
            <span className="mode-switch__indicator" aria-hidden="true" />
            {Object.entries(MODES).map(([key, item]) => (
              <button
                key={key}
                id={`mode-tab-${key}`}
                type="button"
                role="tab"
                aria-selected={mode === key}
                aria-controls="catalog-panel"
                tabIndex={mode === key ? 0 : -1}
                className="mode-switch__button"
                onClick={() => chooseMode(key)}
                onKeyDown={(event) => handleModeKeyDown(event, key)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="trust-note">
            <ShieldCheck size={19} aria-hidden="true" />
            <span>
              Źródła sprawdzone
              <small>Zweryfikowano {formatDate(VERIFIED_ON)}</small>
            </span>
          </div>
        </header>

        <section className="hero" id="top" aria-labelledby="page-title">
          <div className="hero-copy" key={mode}>
            <p className="hero-kicker">{dataSourceLabel}</p>
            <h1 id="page-title">{modeContent.headline}</h1>
          </div>

          {mode === "referral" ? (
            <aside className="disclosure-banner" aria-label="Informacja o linkach partnerskich">
              <Megaphone size={21} aria-hidden="true" />
              <p>
                <strong>Materiał reklamowy.</strong>{" "}
                {hasPersonalizedLinks
                  ? "Niektóre oznaczone linki mogą przynieść właścicielowi serwisu prowizję, bez zwiększania Twojej ceny."
                  : "Wszystkie programy oczekują na Twój aktywny link. Szare karty są nieklikalne i nie prowadzą do stron programów."}
              </p>
            </aside>
          ) : null}

          {catalog.warning ? (
            <p className="data-warning" role="status">
              <Info size={17} aria-hidden="true" />
              {catalog.warning}
            </p>
          ) : null}

          <div className="catalog-toolbar">
            <label className="search-field">
              <MagnifyingGlass size={19} aria-hidden="true" />
              <span className="sr-only">Szukaj ofert</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Szukaj: AI, pociąg, hosting…"
              />
            </label>

            <label className="category-select">
              <span className="sr-only">Filtruj według kategorii</span>
              <select value={category} onChange={(event) => setCategory(event.target.value)}>
                <option value="all">Wszystkie kategorie</option>
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              <CaretDown size={18} weight="bold" aria-hidden="true" />
            </label>

            {mode === "student" ? (
              <label className="free-filter">
                <input
                  type="checkbox"
                  checked={freeOnly}
                  onChange={(event) => setFreeOnly(event.target.checked)}
                />
                <span>Tylko bezpłatne</span>
              </label>
            ) : null}

            <span className="offer-count" aria-live="polite">
              {visibleOfferCount} {pluralizeOffers(visibleOfferCount)}
            </span>
          </div>
        </section>

        <section
          id="catalog-panel"
          className="offers"
          role="tabpanel"
          aria-labelledby={`mode-tab-${mode}`}
        >
          {catalog.source === "loading" ? (
            <div className="catalog-state" role="status">
              Ładuję zweryfikowany katalog…
            </div>
          ) : visibleOffers.length ? (
            <div className="offer-list">
              {visibleOffers.map((offer) => {
                const isInteractive =
                  offer.kind === "student" || isOwnerReferralAvailable(offer);

                return (
                  <OfferRow
                    key={offer.id}
                    offer={offer}
                    isOpen={isInteractive && openOfferId === offer.id}
                    onToggle={
                      isInteractive
                        ? () =>
                            setOpenOfferId((current) =>
                              current === offer.id ? null : offer.id,
                            )
                        : undefined
                    }
                  />
                );
              })}
            </div>
          ) : (
            <div className="catalog-state">
              <strong>Brak ofert dla tych filtrów.</strong>
              <span>Wyczyść wyszukiwanie albo wybierz inną kategorię.</span>
            </div>
          )}
        </section>

        <footer className="footer">
          <p>
            Ceny, dostępność i regulaminy mogą się zmienić. Przed zakupem zawsze potwierdź warunki
            w oficjalnym źródle wskazanym przy ofercie.
          </p>
          <span>© 2026 reflink.</span>
        </footer>
      </div>
    </main>
  );
}
