import prisma from '../database/prisma.js';
import logger from '../utils/logger.js';
import { loadPerksWithSponsorship, evaluatePerks } from '../services/perks.js';

const PERK_TYPES       = ['MEAL', 'TRANSPORT', 'ACCOMMODATION', 'FULL_TRIP', 'OTHER'];
const PERK_CONDITIONS  = ['ALWAYS', 'MIN_GROUP_SIZE', 'SPONSORED'];

function perksEditable(itinerary) {
  return itinerary.reviewStatus === 'NOT_SUBMITTED' || itinerary.reviewStatus === 'REJECTED';
}

class PerkController {
  // GET /api/v1/itineraries/:itineraryId/perks — public list with evaluation.
  static async list(req, res) {
    try {
      const { itineraryId } = req.params;
      const itinerary = await prisma.itinerary.findUnique({
        where: { id: itineraryId },
        select: { id: true, participantCount: true },
      });
      if (!itinerary) return res.status(404).json({ error: 'Itinerary not found.' });

      const perks = await loadPerksWithSponsorship(itineraryId);
      const active = evaluatePerks({ perks, participantCount: itinerary.participantCount });

      return res.status(200).json({ data: perks, active });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // POST /api/v1/itineraries/:itineraryId/perks
  static async create(req, res) {
    try {
      const itinerary = req.itinerary;
      if (!perksEditable(itinerary)) {
        return res.status(400).json({
          error: 'Perks can only be edited while the itinerary is in DRAFT/REJECTED.',
        });
      }

      const { type, description, conditionType, conditionValue, sponsorshipId } = req.body;
      if (!PERK_TYPES.includes(type)) {
        return res.status(400).json({ error: `type must be one of ${PERK_TYPES.join(', ')}` });
      }
      if (!description?.trim()) {
        return res.status(400).json({ error: 'description is required.' });
      }
      const cond = conditionType || 'ALWAYS';
      if (!PERK_CONDITIONS.includes(cond)) {
        return res.status(400).json({ error: `conditionType must be one of ${PERK_CONDITIONS.join(', ')}` });
      }
      if (cond === 'MIN_GROUP_SIZE') {
        const cv = parseInt(conditionValue);
        if (!Number.isInteger(cv) || cv < 1) {
          return res.status(400).json({ error: 'MIN_GROUP_SIZE perks require positive integer conditionValue.' });
        }
      }
      if (cond === 'SPONSORED') {
        if (!sponsorshipId) {
          return res.status(400).json({ error: 'SPONSORED perks require sponsorshipId.' });
        }
        const sponsorship = await prisma.sponsorship.findFirst({
          where: { id: sponsorshipId, itineraryId: itinerary.id },
        });
        if (!sponsorship) {
          return res.status(404).json({ error: 'Sponsorship not found on this itinerary.' });
        }
      }

      const perk = await prisma.perk.create({
        data: {
          itineraryId: itinerary.id,
          type,
          description: description.trim(),
          conditionType: cond,
          conditionValue: cond === 'MIN_GROUP_SIZE' ? parseInt(conditionValue) : null,
          sponsorshipId: cond === 'SPONSORED' ? sponsorshipId : null,
        },
      });

      return res.status(201).json({ data: perk });
    } catch (error) {
      logger.error('Create perk error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // DELETE /api/v1/itineraries/:itineraryId/perks/:perkId
  static async remove(req, res) {
    try {
      const itinerary = req.itinerary;
      const { perkId } = req.params;
      if (!perksEditable(itinerary)) {
        return res.status(400).json({
          error: 'Perks can only be edited while the itinerary is in DRAFT/REJECTED.',
        });
      }

      const perk = await prisma.perk.findFirst({
        where: { id: perkId, itineraryId: itinerary.id },
      });
      if (!perk) return res.status(404).json({ error: 'Perk not found.' });

      await prisma.perk.delete({ where: { id: perkId } });
      return res.status(200).json({ message: 'Perk deleted.' });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }
}

export default PerkController;
