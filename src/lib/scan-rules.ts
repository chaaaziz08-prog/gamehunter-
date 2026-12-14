export interface ClaimEligibilityInput {
  verification_status: string;
  offer_type: string;
}

/** Only an official, verified free-to-keep offer may enter the claim workflow. */
export function isClaimEligible(offer: ClaimEligibilityInput): boolean {
  return offer.verification_status === "verified" &&
    (offer.offer_type === "temporary_free_to_keep" || offer.offer_type === "permanent_free");
}

/** The notification window is 24 hours and never includes offers that already ended. */
export function isExpiringSoon(endsAt: string | null, now = new Date()): boolean {
  if (!endsAt) return false;
  const remaining = new Date(endsAt).getTime() - now.getTime();
  return Number.isFinite(remaining) && remaining > 0 && remaining <= 24 * 60 * 60 * 1000;
}
