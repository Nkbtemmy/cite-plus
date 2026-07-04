import prisma from '../database/prisma.js';

/**
 * Perk evaluation — given an itinerary's perks and the current group state,
 * return the perks that are *active* right now. Used to:
 *   - Show joiners which perks they'll get when they book
 *   - Snapshot perks onto each Booking at confirm time
 *   - Render perks publicly on the itinerary page
 *
 * Conditions:
 *   ALWAYS         — perk always applies
 *   MIN_GROUP_SIZE — perk applies iff participantCount + thisJoinerSeats ≥ conditionValue
 *   SPONSORED      — perk applies iff the linked sponsorship.status === CONFIRMED
 */

export function evaluatePerks({ perks, participantCount, extraSeats = 0 }) {
  const effective = (participantCount ?? 0) + (extraSeats ?? 0);
  return perks
    .filter((p) => {
      switch (p.conditionType) {
        case 'ALWAYS':
          return true;
        case 'MIN_GROUP_SIZE':
          return Number.isInteger(p.conditionValue) && effective >= p.conditionValue;
        case 'SPONSORED':
          return p.sponsorship?.status === 'CONFIRMED';
        default:
          return false;
      }
    })
    .map((p) => ({
      perkId: p.id,
      type: p.type,
      description: p.description,
      conditionType: p.conditionType,
      conditionValue: p.conditionValue,
      sponsorshipId: p.sponsorshipId,
    }));
}

export async function loadPerksWithSponsorship(itineraryId, tx = prisma) {
  return tx.perk.findMany({
    where: { itineraryId },
    include: { sponsorship: { select: { id: true, status: true, partnerId: true } } },
  });
}

export default { evaluatePerks, loadPerksWithSponsorship };
