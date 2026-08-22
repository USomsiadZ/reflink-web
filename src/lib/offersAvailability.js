function isExpired(offer, today) {
  return Boolean(offer.validUntil && offer.validUntil < today);
}

function isHttpsUrl(value) {
  if (typeof value !== "string" || !value.trim()) return false;

  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export function isOwnerReferralAvailable(
  offer,
  today = new Date().toISOString().slice(0, 10),
) {
  if (offer?.kind !== "referral") return false;

  return (
    offer.affiliate === true &&
    offer.configured === true &&
    offer.destinationType === "personalized_referral" &&
    offer.status === "active" &&
    isHttpsUrl(offer.destinationUrl) &&
    offer.destinationUrl !== offer.sourceUrl &&
    Boolean(offer.ownerBenefitText?.trim()) &&
    !isExpired(offer, today)
  );
}

export function isOfferCurrent(offer, today = new Date().toISOString().slice(0, 10)) {
  return !isExpired(offer, today);
}
