import prisma from '../database/prisma.js';
import logger from '../utils/logger.js';

const PARTNER_TYPES = ['FUEL', 'ACCOMMODATION', 'RESTAURANT', 'TRANSPORT', 'OTHER'];

// Sponsorships can only be added/removed while the itinerary is not yet
// approved — the admin shouldn't have to re-review every time a planner
// shuffles partner logos.
function sponsorshipsEditable(itinerary) {
  return itinerary.reviewStatus === 'NOT_SUBMITTED' || itinerary.reviewStatus === 'REJECTED';
}

class SponsorshipController {
  // GET /api/v1/itineraries/:itineraryId/sponsorships — owner + admin can see all,
  // public sees only CONFIRMED sponsorships of PUBLISHED itineraries.
  static async list(req, res) {
    try {
      const { itineraryId } = req.params;
      const itinerary = await prisma.itinerary.findUnique({ where: { id: itineraryId } });
      if (!itinerary) return res.status(404).json({ error: 'Itinerary not found.' });

      const isOwner = req.userId && itinerary.plannerId === req.userId;
      const isAdmin = req.user?.role === 'ADMIN';

      const where = { itineraryId };
      if (!isOwner && !isAdmin) {
        where.status = 'CONFIRMED';
        if (itinerary.status !== 'PUBLISHED') {
          return res.status(200).json({ data: [] });
        }
      }

      const sponsorships = await prisma.sponsorship.findMany({
        where,
        orderBy: { createdAt: 'asc' },
        include: { partner: true },
      });

      return res.status(200).json({ data: sponsorships });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // POST /api/v1/itineraries/:itineraryId/sponsorships
  // Body: { partnerId, contribution, estimatedValue?, currency?, notes? }
  static async attach(req, res) {
    try {
      const itinerary = req.itinerary; // isOwnerOfItinerary
      if (!sponsorshipsEditable(itinerary)) {
        return res.status(400).json({
          error: 'Sponsorships can only be added while the itinerary is in DRAFT/REJECTED.',
        });
      }

      const { partnerId, contribution, estimatedValue, currency, notes } = req.body;
      if (!partnerId) return res.status(400).json({ error: 'partnerId is required.' });
      if (!PARTNER_TYPES.includes(contribution)) {
        return res.status(400).json({ error: `contribution must be one of ${PARTNER_TYPES.join(', ')}` });
      }

      const partner = await prisma.partner.findUnique({ where: { id: partnerId } });
      if (!partner) return res.status(404).json({ error: 'Partner not found.' });
      if (partner.status !== 'APPROVED') {
        return res.status(400).json({ error: 'Only APPROVED partners can be attached.' });
      }

      try {
        const sponsorship = await prisma.sponsorship.create({
          data: {
            itineraryId: itinerary.id,
            partnerId,
            contribution,
            estimatedValue: estimatedValue != null ? parseFloat(estimatedValue) : null,
            currency: currency || 'USD',
            notes: notes?.trim() || null,
            status: 'PENDING',
          },
          include: { partner: true },
        });
        return res.status(201).json({ data: sponsorship });
      } catch (e) {
        if (e.code === 'P2002') {
          return res.status(409).json({
            error: 'This partner is already attached for this contribution type.',
          });
        }
        throw e;
      }
    } catch (error) {
      logger.error('Attach sponsorship error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // DELETE /api/v1/sponsorships/:sponsorshipId — owner planner or admin.
  // Removing a CONFIRMED sponsorship reflags the itinerary per pull-out policy.
  static async remove(req, res) {
    try {
      const { sponsorshipId } = req.params;
      const sponsorship = await prisma.sponsorship.findUnique({
        where: { id: sponsorshipId },
        include: { itinerary: { select: { plannerId: true, status: true } } },
      });
      if (!sponsorship) return res.status(404).json({ error: 'Sponsorship not found.' });

      const isOwner = sponsorship.itinerary.plannerId === req.userId;
      const isAdmin = req.user?.role === 'ADMIN';
      if (!isOwner && !isAdmin) {
        return res.status(403).json({ error: 'Not your sponsorship.' });
      }

      const wasConfirmed = sponsorship.status === 'CONFIRMED';

      await prisma.$transaction(async (tx) => {
        await tx.sponsorship.delete({ where: { id: sponsorshipId } });
        if (wasConfirmed) {
          await tx.itinerary.update({
            where: { id: sponsorship.itineraryId },
            data: {
              reviewStatus: 'PENDING_REVIEW',
              status: 'DRAFT',
              publishedAt: null,
            },
          });
        }
        // Detach any perks that referenced this sponsorship.
        await tx.perk.updateMany({
          where: { sponsorshipId },
          data: { sponsorshipId: null },
        });
      });

      await prisma.legalAuditLog.create({
        data: {
          actorUserId: req.userId,
          action: 'SPONSORSHIP_REMOVED',
          subjectType: 'Sponsorship',
          subjectId: sponsorshipId,
          payload: { reflagged: wasConfirmed, itineraryId: sponsorship.itineraryId },
          ipAddress: req.ip,
          userAgent: req.get('user-agent') || null,
        },
      });

      return res.status(200).json({
        message: wasConfirmed
          ? 'Sponsorship removed. The itinerary has been re-flagged for review.'
          : 'Sponsorship removed.',
      });
    } catch (error) {
      logger.error('Remove sponsorship error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // POST /api/v1/admin/sponsorships/:sponsorshipId/review
  // Body: { decision: 'CONFIRM' | 'DECLINE', notes? }
  static async review(req, res) {
    try {
      const { sponsorshipId } = req.params;
      const { decision, notes } = req.body;
      if (!['CONFIRM', 'DECLINE'].includes(decision)) {
        return res.status(400).json({ error: "decision must be 'CONFIRM' or 'DECLINE'." });
      }
      if (decision === 'DECLINE' && !notes?.trim()) {
        return res.status(400).json({ error: 'notes are required when declining.' });
      }

      const sponsorship = await prisma.sponsorship.findUnique({ where: { id: sponsorshipId } });
      if (!sponsorship) return res.status(404).json({ error: 'Sponsorship not found.' });

      const newStatus = decision === 'CONFIRM' ? 'CONFIRMED' : 'DECLINED';
      const wasConfirmed = sponsorship.status === 'CONFIRMED';
      const willBeUnconfirmed = wasConfirmed && newStatus !== 'CONFIRMED';

      const updated = await prisma.$transaction(async (tx) => {
        const u = await tx.sponsorship.update({
          where: { id: sponsorshipId },
          data: {
            status: newStatus,
            reviewedById: req.userId,
            reviewedAt: new Date(),
            reviewNotes: notes?.trim() || null,
          },
        });

        if (willBeUnconfirmed) {
          // Pull-out — kick the itinerary back to pending review.
          await tx.itinerary.update({
            where: { id: sponsorship.itineraryId },
            data: { reviewStatus: 'PENDING_REVIEW', status: 'DRAFT', publishedAt: null },
          });
        }

        await tx.legalAuditLog.create({
          data: {
            actorUserId: req.userId,
            action: decision === 'CONFIRM' ? 'SPONSORSHIP_CONFIRMED' : 'SPONSORSHIP_DECLINED',
            subjectType: 'Sponsorship',
            subjectId: sponsorshipId,
            payload: { itineraryId: sponsorship.itineraryId, reflagged: willBeUnconfirmed },
            ipAddress: req.ip,
            userAgent: req.get('user-agent') || null,
          },
        });

        return u;
      });

      return res.status(200).json({ data: updated });
    } catch (error) {
      logger.error('Review sponsorship error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }
}

export default SponsorshipController;
