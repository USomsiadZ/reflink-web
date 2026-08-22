import { createClient } from "@supabase/supabase-js";
import { LOCAL_OFFERS } from "../data/offers.js";
import { isOfferCurrent } from "./offersAvailability.js";

const viteEnv = import.meta.env ?? {};
const supabaseUrl = viteEnv.VITE_SUPABASE_URL?.trim();
const supabasePublishableKey = viteEnv.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

export const hasSupabaseConfig = Boolean(supabaseUrl && supabasePublishableKey);

function getCurrentLocalOffers() {
  const today = new Date().toISOString().slice(0, 10);
  return LOCAL_OFFERS.filter((offer) => isOfferCurrent(offer, today));
}

const supabase = hasSupabaseConfig
  ? createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    })
  : null;

let catalogPromise;

function normalizeSupabaseOffer(row) {
  return {
    id: row.slug,
    kind: row.kind,
    name: row.name,
    category: row.category,
    benefitLabel: row.benefit_label,
    isFree: row.is_free,
    isFeatured: row.is_featured,
    iconKey: row.icon_key,
    iconTone: row.icon_tone,
    title: row.title,
    description: row.description,
    durationText: row.duration_text,
    conditionsText: row.conditions_text,
    benefitText: row.benefit_text,
    ownerBenefitText: row.owner_benefit_text,
    region: row.region,
    sourceUrl: row.source_url,
    destinationUrl: row.destination_url,
    destinationType: row.destination_type,
    status: row.status,
    affiliate: row.affiliate,
    programType: row.program_type,
    configured: row.configured,
    publicPromotionAllowed: row.public_promotion_allowed,
    verificationResult: row.verification_result,
    rejectionReason: row.rejection_reason,
    setupInstructions: row.setup_instructions,
    validUntil: row.valid_until,
    verifiedAt: row.last_verified_at,
    tags: row.tags ?? [],
    sortOrder: row.sort_order,
  };
}

async function fetchOffers() {
  if (!supabase) {
    return {
      offers: getCurrentLocalOffers(),
      source: "local",
      warning: null,
    };
  }

  try {
    const { data, error } = await supabase
      .from("offers")
      .select("*")
      .eq("is_published", true)
      .order("sort_order", { ascending: true });

    if (error) throw error;
    if (!data?.length) throw new Error("Supabase returned an empty offer catalog.");

    return {
      offers: data.map(normalizeSupabaseOffer),
      source: "supabase",
      warning: null,
    };
  } catch {
    return {
      offers: getCurrentLocalOffers(),
      source: "local-fallback",
      warning:
        "Nie udało się pobrać katalogu z Supabase. Pokazujemy ostatni zweryfikowany zestaw lokalny.",
    };
  }
}

export function loadOffers() {
  catalogPromise ??= fetchOffers();
  return catalogPromise;
}
