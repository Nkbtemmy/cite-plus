import prisma from '../database/prisma.js';
import logger from '../utils/logger.js';
import { vehicleExpiryIssues } from './vehicle.js';

// Minimum fields an itinerary must carry before a planner is allowed to
// submit it for admin review. Keeps the queue from filling with empty drafts.
const REQUIRED_BEFORE_SUBMIT = [
  'title', 'description', 'location', 'startDate', 'endDate',
  'maxParticipants', 'price',
];

async function checkVehicleGate(itinerary) {
  if (!itinerary.requiresVehicle) return null;
  if (!itinerary.vehicleId) {
    return 'Itinerary requires a vehicle but none is assigned. Register and assign one first.';
  }
  const vehicle = await prisma.vehicle.findUnique({ where: { id: itinerary.vehicleId } });
  const issues = vehicleExpiryIssues(vehicle);
  if (issues.length) {
    return `Vehicle is not ready for review: ${issues.join('; ')}.`;
  }
  return null;
}

async function checkSponsorshipGate(itineraryId) {
  // Every sponsorship on a publishable itinerary must be CONFIRMED.
  const pending = await prisma.sponsorship.count({
    where: { itineraryId, status: { in: ['PENDING', 'DECLINED', 'WITHDRAWN'] } },
  });
  if (pending > 0) {
    return `${pending} sponsorship(s) are not CONFIRMED. Resolve them or remove them before approval.`;
  }
  return null;
}

class ItineraryReviewController {
  // POST /api/v1/itineraries/:itineraryId/submit-for-review
  // Owner planner moves a DRAFT itinerary into PENDING_REVIEW.
  static async submitForReview(req, res) {
    try {
      const itinerary = req.itinerary; // set by isOwnerOfItinerary middleware

      if (itinerary.status === 'PUBLISHED') {
        return res.status(400).json({ error: 'This itinerary is already published.' });
      }
      if (itinerary.status === 'ARCHIVED' || itinerary.status === 'CANCELLED') {
        return res.status(400).json({ error: `Cannot submit ${itinerary.status.toLowerCase()} itineraries for review.` });
      }
      if (itinerary.reviewStatus === 'PENDING_REVIEW') {
        return res.status(400).json({ error: 'Itinerary is already under review.' });
      }

      const missing = REQUIRED_BEFORE_SUBMIT.filter((f) => {
        const v = itinerary[f];
        if (v === null || v === undefined) return true;
        if (typeof v === 'string' && v.trim() === '') return true;
        return false;
      });
      if (missing.length) {
        return res.status(400).json({
          error: 'Cannot submit — missing required fields.',
          missing,
        });
      }

      // Planners must be KYC-verified before any of their itineraries can go live.
      const application = await prisma.plannerApplication.findUnique({
        where: { userId: req.userId },
        select: { kycStatus: true },
      });
      if (!application || application.kycStatus !== 'VERIFIED') {
        return res.status(403).json({
          error: 'Your KYC must be VERIFIED before submitting itineraries.',
          kycStatus: application?.kycStatus || 'NOT_STARTED',
        });
      }

      const vehicleError = await checkVehicleGate(itinerary);
      if (vehicleError) {
        return res.status(400).json({ error: vehicleError });
      }

      const updated = await prisma.itinerary.update({
        where: { id: itinerary.id },
        data: {
          reviewStatus: 'PENDING_REVIEW',
          submittedForReviewAt: new Date(),
          // Clear stale review fields from any prior REJECTED round.
          reviewedAt: null,
          reviewedById: null,
          reviewNotes: null,
        },
      });

      await prisma.legalAuditLog.create({
        data: {
          actorUserId: req.userId,
          action: 'ITINERARY_SUBMITTED_FOR_REVIEW',
          subjectType: 'Itinerary',
          subjectId: itinerary.id,
          payload: { title: itinerary.title },
          ipAddress: req.ip,
          userAgent: req.get('user-agent') || null,
        },
      });

      return res.status(200).json({
        message: 'Itinerary submitted for admin review.',
        data: updated,
      });
    } catch (error) {
      logger.error('Submit itinerary for review error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // GET /api/v1/admin/itineraries/pending-review
  static async listPendingReview(req, res) {
    try {
      const { page = 1, limit = 20 } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);

      const where = { reviewStatus: 'PENDING_REVIEW' };

      const [items, total, pendingCount, approvedCount, rejectedCount] = await Promise.all([
        prisma.itinerary.findMany({
          where,
          skip,
          take: parseInt(limit),
          // Oldest pending first — fair queue.
          orderBy: { submittedForReviewAt: 'asc' },
          include: {
            planner: {
              select: {
                id: true, firstName: true, lastName: true, email: true,
                plannerApplication: { select: { kycStatus: true } },
              },
            },
          },
        }),
        prisma.itinerary.count({ where }),
        prisma.itinerary.count({ where: { reviewStatus: 'PENDING_REVIEW' } }),
        prisma.itinerary.count({ where: { reviewStatus: 'APPROVED' } }),
        prisma.itinerary.count({ where: { reviewStatus: 'REJECTED' } }),
      ]);

      return res.status(200).json({
        data: items,
        total,
        page: parseInt(page),
        counts: { pending: pendingCount, approved: approvedCount, rejected: rejectedCount },
      });
    } catch (error) {
      logger.error('List pending review itineraries error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // POST /api/v1/admin/itineraries/:itineraryId/review
  // Body: { decision: 'APPROVE' | 'REJECT', notes?, autoPublish? }
  static async reviewItinerary(req, res) {
    try {
      const { itineraryId } = req.params;
      const { decision, notes, autoPublish } = req.body;

      if (!['APPROVE', 'REJECT'].includes(decision)) {
        return res.status(400).json({ error: "decision must be 'APPROVE' or 'REJECT'." });
      }

      const itinerary = await prisma.itinerary.findUnique({ where: { id: itineraryId } });
      if (!itinerary) {
        return res.status(404).json({ error: 'Itinerary not found.' });
      }
      if (itinerary.reviewStatus !== 'PENDING_REVIEW') {
        return res.status(400).json({
          error: 'Only PENDING_REVIEW itineraries can be reviewed.',
          currentReviewStatus: itinerary.reviewStatus,
        });
      }
      if (decision === 'REJECT' && !notes?.trim()) {
        return res.status(400).json({ error: 'notes are required when rejecting.' });
      }

      // Re-check vehicle gate at review time — docs may have expired between
      // submission and admin pickup.
      if (decision === 'APPROVE') {
        const vehicleError = await checkVehicleGate(itinerary);
        if (vehicleError) {
          return res.status(400).json({ error: vehicleError });
        }
        const sponsorError = await checkSponsorshipGate(itineraryId);
        if (sponsorError) {
          return res.status(400).json({ error: sponsorError });
        }
      }

      const now = new Date();
      const shouldPublish = decision === 'APPROVE' && autoPublish !== false;

      const updated = await prisma.$transaction(async (tx) => {
        const u = await tx.itinerary.update({
          where: { id: itineraryId },
          data: {
            reviewStatus: decision === 'APPROVE' ? 'APPROVED' : 'REJECTED',
            reviewedById: req.userId,
            reviewedAt: now,
            reviewNotes: notes?.trim() || null,
            ...(shouldPublish && { status: 'PUBLISHED', publishedAt: now }),
          },
        });

        await tx.legalAuditLog.create({
          data: {
            actorUserId: req.userId,
            action: decision === 'APPROVE' ? 'ITINERARY_REVIEW_APPROVED' : 'ITINERARY_REVIEW_REJECTED',
            subjectType: 'Itinerary',
            subjectId: itineraryId,
            payload: {
              title: itinerary.title,
              plannerId: itinerary.plannerId,
              autoPublished: shouldPublish,
              notes: notes?.trim() || null,
            },
            ipAddress: req.ip,
            userAgent: req.get('user-agent') || null,
          },
        });

        return u;
      });

      return res.status(200).json({
        message: decision === 'APPROVE'
          ? (shouldPublish ? 'Itinerary approved and published.' : 'Itinerary approved.')
          : 'Itinerary rejected.',
        data: updated,
      });
    } catch (error) {
      logger.error('Review itinerary error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }
}

export default ItineraryReviewController;
