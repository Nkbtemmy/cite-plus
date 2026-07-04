import prisma from '../database/prisma.js';
import logger from '../utils/logger.js';
import { resolveActiveTier } from '../services/pricing.js';
import { loadPerksWithSponsorship, evaluatePerks } from '../services/perks.js';

function yearsBetween(date, now = new Date()) {
  if (!date) return null;
  const diff = now.getTime() - new Date(date).getTime();
  return diff / (365.25 * 24 * 3600 * 1000);
}

class BookingController {
  static async create(req, res) {
    try {
      const { itineraryId } = req.params;
      const { numberOfParticipants, seatCount, specialRequests } = req.body;

      // Accept either name; keep both in sync on write.
      const seats = parseInt(seatCount ?? numberOfParticipants ?? 1);
      if (!Number.isInteger(seats) || seats < 1) {
        return res.status(400).json({ error: 'seatCount must be a positive integer.' });
      }

      // ── Safety readiness gate (Phase 0) ──────────────────────────
      const user = await prisma.user.findUnique({
        where: { id: req.userId },
        select: {
          isVerified: true, isPhoneVerified: true, dateOfBirth: true,
          emergencyContactName: true, emergencyContactPhone: true,
          suspendedAt: true,
        },
      });
      if (user?.suspendedAt) {
        return res.status(403).json({ error: 'Your account is suspended.' });
      }
      const missing = [];
      if (!user?.isVerified)       missing.push('emailVerification');
      if (!user?.isPhoneVerified)  missing.push('phoneVerification');
      if (!user?.dateOfBirth)      missing.push('dateOfBirth');
      if (!user?.emergencyContactName || !user?.emergencyContactPhone) missing.push('emergencyContact');
      if (missing.length) {
        return res.status(400).json({
          error: 'Your safety profile must be complete before joining a trip.',
          missing,
        });
      }

      const itinerary = await prisma.itinerary.findUnique({
        where: { id: itineraryId },
        include: { pricingTiers: true },
      });
      if (!itinerary) {
        return res.status(404).json({ error: 'Itinerary not found.' });
      }
      if (itinerary.status !== 'PUBLISHED') {
        return res.status(400).json({ error: 'This itinerary is not available for booking.' });
      }

      // ── Phase 4 — Privacy gate ───────────────────────────────────
      if (itinerary.visibility === 'PRIVATE') {
        const invitation = await prisma.itineraryInvitation.findUnique({
          where: { itineraryId_invitedUserId: { itineraryId, invitedUserId: req.userId } },
        });
        if (!invitation || invitation.status === 'REVOKED' || invitation.status === 'DECLINED') {
          return res.status(404).json({ error: 'Itinerary not found.' });
        }
      }

      // ── Phase 5 — Age gate ──────────────────────────────────────
      if (Number.isInteger(itinerary.minAge) && itinerary.minAge > 0) {
        const age = yearsBetween(user.dateOfBirth);
        if (age == null || age < itinerary.minAge) {
          return res.status(400).json({
            error: `This trip requires a minimum age of ${itinerary.minAge}.`,
          });
        }
      }

      // ── Phase 0 — Versioned waiver acceptance ────────────────────
      const { acceptedLegalDocumentIds } = req.body;
      const requiredDocs = await prisma.legalDocument.findMany({
        where: { isRequiredOnJoin: true },
        include: { versions: { where: { isCurrent: true }, take: 1 } },
      });
      const acceptedSet = new Set(Array.isArray(acceptedLegalDocumentIds) ? acceptedLegalDocumentIds : []);
      const notAccepted = requiredDocs
        .filter((d) => !acceptedSet.has(d.id))
        .map((d) => ({ id: d.id, slug: d.slug, title: d.title }));
      if (notAccepted.length) {
        return res.status(400).json({
          error: 'You must accept all required legal documents before joining.',
          notAccepted,
        });
      }
      const acceptedLegalVersions = requiredDocs
        .filter((d) => d.versions[0])
        .map((d) => ({
          documentId: d.id,
          slug: d.slug,
          versionId: d.versions[0].id,
          version: d.versions[0].version,
        }));

      // Respect the cap. participantCount counts CONFIRMED seats; we also
      // include the joiner's own seats so the cap can never be exceeded.
      if ((itinerary.participantCount ?? 0) + seats > itinerary.maxParticipants) {
        return res.status(400).json({
          error: `Only ${itinerary.maxParticipants - (itinerary.participantCount ?? 0)} seat(s) remain.`,
        });
      }

      const existing = await prisma.booking.findUnique({
        where: { userId_itineraryId: { userId: req.userId, itineraryId } },
      });
      if (existing && existing.status !== 'CANCELLED') {
        return res.status(400).json({ error: 'You have already booked this itinerary.' });
      }

      // Snapshot the active tier so retroactive group-size changes never
      // re-price an existing booking.
      const active = await resolveActiveTier(itinerary);
      const unitPrice = parseFloat(active?.unitPrice ?? itinerary.price);
      const totalPrice = unitPrice * seats;

      // Snapshot active perks the joiner qualifies for, including this booking's seats.
      const perks = await loadPerksWithSponsorship(itineraryId);
      const appliedPerks = evaluatePerks({
        perks,
        participantCount: itinerary.participantCount,
        extraSeats: seats,
      });

      const booking = await prisma.booking.create({
        data: {
          userId: req.userId,
          itineraryId,
          numberOfParticipants: seats,
          seatCount: seats,
          totalPrice,
          unitPriceApplied: unitPrice,
          appliedTierId: active?.tierId || null,
          appliedPerks,
          acceptedLegalVersions,
          emergencyContactName: user.emergencyContactName,
          emergencyContactPhone: user.emergencyContactPhone,
          isPaymentHeldInEscrow: true,
          specialRequests: specialRequests || null,
          status: 'PENDING',
        },
        include: {
          itinerary: {
            select: { id: true, title: true, location: true, imageUrl: true, startDate: true, endDate: true },
          },
          appliedTier: { select: { id: true, label: true, minParticipants: true, pricePerPerson: true } },
        },
      });

      await prisma.legalAuditLog.create({
        data: {
          actorUserId: req.userId,
          action: 'BOOKING_CREATED',
          subjectType: 'Booking',
          subjectId: booking.id,
          payload: {
            itineraryId,
            seats,
            totalPrice,
            acceptedLegalVersions,
          },
          ipAddress: req.ip,
          userAgent: req.get('user-agent') || null,
        },
      });

      await prisma.itinerary.update({
        where: { id: itineraryId },
        data: { bookingCount: { increment: 1 } },
      }).catch(() => {});

      return res.status(201).json({
        status: 201,
        message: 'Booking created successfully. Awaiting confirmation.',
        data: booking,
      });
    } catch (error) {
      logger.error('Booking create error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async getMyBookings(req, res) {
    try {
      const bookings = await prisma.booking.findMany({
        where: { userId: req.userId },
        include: {
          itinerary: {
            select: {
              id: true, title: true, location: true, imageUrl: true,
              startDate: true, endDate: true, price: true, difficulty: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      return res.status(200).json({ data: bookings, total: bookings.length });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async cancelBooking(req, res) {
    try {
      const { bookingId } = req.params;

      const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
      if (!booking || booking.userId !== req.userId) {
        return res.status(404).json({ error: 'Booking not found.' });
      }
      if (booking.status === 'CANCELLED') {
        return res.status(400).json({ error: 'Booking is already cancelled.' });
      }

      const wasConfirmed = booking.status === 'CONFIRMED';

      await prisma.$transaction(async (tx) => {
        await tx.booking.update({
          where: { id: bookingId },
          data: { status: 'CANCELLED', cancelledAt: new Date() },
        });
        if (wasConfirmed) {
          await tx.itinerary.update({
            where: { id: booking.itineraryId },
            data: { participantCount: { decrement: booking.seatCount || booking.numberOfParticipants } },
          });
        }
      });

      return res.status(200).json({ message: 'Booking cancelled successfully.' });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }
}

export default BookingController;
