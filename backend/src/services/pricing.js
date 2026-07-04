import prisma from '../database/prisma.js';

/**
 * Pricing engine — single source of truth for "what price does a joiner pay
 * right now on itinerary X?".
 *
 * Rules:
 *   1. If the itinerary has zero PricingTiers, fall back to Itinerary.price.
 *   2. Otherwise: active tier = the tier with the largest `minParticipants`
 *      that is ≤ the itinerary's current `participantCount`.
 *   3. If `participantCount` is below the smallest tier's `minParticipants`,
 *      the smallest tier still applies (it's the "starting" price).
 *
 * The active tier is *snapshotted* onto the Booking at confirmation time,
 * so this function is only used at quote/confirm — never to retro-price.
 */

export async function resolveActiveTier(itineraryOrId, tx = prisma) {
  const itinerary = typeof itineraryOrId === 'string'
    ? await tx.itinerary.findUnique({
        where: { id: itineraryOrId },
        select: { id: true, price: true, participantCount: true, pricingTiers: { orderBy: { minParticipants: 'asc' } } },
      })
    : itineraryOrId;

  if (!itinerary) return null;

  const tiers = itinerary.pricingTiers || [];
  if (!tiers.length) {
    return {
      tierId: null,
      label: null,
      unitPrice: itinerary.price,
      source: 'itinerary-base-price',
    };
  }

  // Walk tiers in ascending minParticipants; keep the last one whose threshold
  // is ≤ participantCount. If none qualify, the first tier still applies.
  const sorted = [...tiers].sort((a, b) => a.minParticipants - b.minParticipants);
  let chosen = sorted[0];
  for (const t of sorted) {
    if (t.minParticipants <= (itinerary.participantCount ?? 0)) chosen = t;
  }

  return {
    tierId: chosen.id,
    label: chosen.label,
    unitPrice: chosen.pricePerPerson,
    source: 'tier',
  };
}

/**
 * Increment / decrement an itinerary's participantCount atomically. Used by
 * the booking flow on CONFIRM / CANCEL transitions.
 */
export async function adjustParticipantCount(itineraryId, delta, tx = prisma) {
  if (!Number.isInteger(delta) || delta === 0) return;
  await tx.itinerary.update({
    where: { id: itineraryId },
    data: { participantCount: { increment: delta } },
  });
}

export default { resolveActiveTier, adjustParticipantCount };
