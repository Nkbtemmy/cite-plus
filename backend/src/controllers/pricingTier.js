import prisma from '../database/prisma.js';
import logger from '../utils/logger.js';
import { resolveActiveTier } from '../services/pricing.js';

// Tiers can be edited freely while the itinerary is DRAFT / REJECTED.
// Once it goes to PENDING_REVIEW or beyond, edits are locked — the planner
// must take the itinerary back to DRAFT (via content edit) to change pricing.
function tiersEditable(itinerary) {
  return ['DRAFT', 'CANCELLED'].includes(itinerary.status)
    || itinerary.reviewStatus === 'REJECTED'
    || itinerary.reviewStatus === 'NOT_SUBMITTED';
}

class PricingTierController {
  // GET /api/v1/itineraries/:itineraryId/pricing-tiers
  // Public — anyone viewing the itinerary should see the price ladder.
  static async list(req, res) {
    try {
      const { itineraryId } = req.params;
      const tiers = await prisma.pricingTier.findMany({
        where: { itineraryId },
        orderBy: { minParticipants: 'asc' },
      });

      const active = await resolveActiveTier(itineraryId);

      return res.status(200).json({
        data: tiers,
        active,
      });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // POST /api/v1/itineraries/:itineraryId/pricing-tiers
  // Body: { minParticipants, pricePerPerson, label? }
  static async create(req, res) {
    try {
      const itinerary = req.itinerary; // from isOwnerOfItinerary
      if (!tiersEditable(itinerary)) {
        return res.status(400).json({
          error: 'Pricing tiers can only be edited while the itinerary is DRAFT or NOT_SUBMITTED.',
        });
      }

      const { minParticipants, pricePerPerson, label } = req.body;
      const min = parseInt(minParticipants);
      const price = parseFloat(pricePerPerson);

      if (!Number.isInteger(min) || min < 1) {
        return res.status(400).json({ error: 'minParticipants must be a positive integer.' });
      }
      if (!Number.isFinite(price) || price < 0) {
        return res.status(400).json({ error: 'pricePerPerson must be a non-negative number.' });
      }
      if (min > itinerary.maxParticipants) {
        return res.status(400).json({ error: 'minParticipants exceeds maxParticipants on this itinerary.' });
      }

      try {
        const tier = await prisma.pricingTier.create({
          data: {
            itineraryId: itinerary.id,
            minParticipants: min,
            pricePerPerson: price,
            label: label?.trim() || null,
          },
        });
        return res.status(201).json({ data: tier });
      } catch (e) {
        if (e.code === 'P2002') {
          return res.status(409).json({ error: 'A tier already exists at this minParticipants threshold.' });
        }
        throw e;
      }
    } catch (error) {
      logger.error('Create pricing tier error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // PATCH /api/v1/itineraries/:itineraryId/pricing-tiers/:tierId
  static async update(req, res) {
    try {
      const itinerary = req.itinerary;
      const { tierId } = req.params;

      if (!tiersEditable(itinerary)) {
        return res.status(400).json({
          error: 'Pricing tiers can only be edited while the itinerary is DRAFT or NOT_SUBMITTED.',
        });
      }

      const tier = await prisma.pricingTier.findFirst({
        where: { id: tierId, itineraryId: itinerary.id },
      });
      if (!tier) return res.status(404).json({ error: 'Tier not found on this itinerary.' });

      const patch = {};
      if (req.body.label !== undefined) patch.label = req.body.label?.trim() || null;
      if (req.body.minParticipants !== undefined) {
        const min = parseInt(req.body.minParticipants);
        if (!Number.isInteger(min) || min < 1) {
          return res.status(400).json({ error: 'minParticipants must be a positive integer.' });
        }
        if (min > itinerary.maxParticipants) {
          return res.status(400).json({ error: 'minParticipants exceeds maxParticipants on this itinerary.' });
        }
        patch.minParticipants = min;
      }
      if (req.body.pricePerPerson !== undefined) {
        const price = parseFloat(req.body.pricePerPerson);
        if (!Number.isFinite(price) || price < 0) {
          return res.status(400).json({ error: 'pricePerPerson must be a non-negative number.' });
        }
        patch.pricePerPerson = price;
      }

      try {
        const updated = await prisma.pricingTier.update({ where: { id: tierId }, data: patch });
        return res.status(200).json({ data: updated });
      } catch (e) {
        if (e.code === 'P2002') {
          return res.status(409).json({ error: 'A tier already exists at this minParticipants threshold.' });
        }
        throw e;
      }
    } catch (error) {
      logger.error('Update pricing tier error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // DELETE /api/v1/itineraries/:itineraryId/pricing-tiers/:tierId
  static async remove(req, res) {
    try {
      const itinerary = req.itinerary;
      const { tierId } = req.params;

      if (!tiersEditable(itinerary)) {
        return res.status(400).json({
          error: 'Pricing tiers can only be edited while the itinerary is DRAFT or NOT_SUBMITTED.',
        });
      }

      // Deleting a tier that has been snapshotted onto bookings is fine —
      // the snapshot lives on Booking.unitPriceApplied + appliedTierId
      // (which becomes a dangling FK; Prisma keeps the historical value).
      // Use SET NULL semantics by clearing references first.
      await prisma.$transaction(async (tx) => {
        await tx.booking.updateMany({
          where: { appliedTierId: tierId },
          data: { appliedTierId: null },
        });
        await tx.pricingTier.delete({ where: { id: tierId } });
      });

      return res.status(200).json({ message: 'Tier deleted.' });
    } catch (error) {
      if (error.code === 'P2025') {
        return res.status(404).json({ error: 'Tier not found.' });
      }
      logger.error('Delete pricing tier error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }
}

export default PricingTierController;
