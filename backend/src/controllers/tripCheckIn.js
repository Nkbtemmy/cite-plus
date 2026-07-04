import prisma from '../database/prisma.js';
import logger from '../utils/logger.js';

class TripCheckInController {
  // POST /api/v1/itineraries/:itineraryId/check-ins
  // Body: { bookingId, latitude?, longitude?, note? }
  // Only the itinerary's planner (or an admin) can check joiners in.
  static async checkIn(req, res) {
    try {
      const { itineraryId } = req.params;
      const { bookingId, latitude, longitude, note } = req.body;

      const itinerary = await prisma.itinerary.findUnique({ where: { id: itineraryId } });
      if (!itinerary) return res.status(404).json({ error: 'Itinerary not found.' });
      if (itinerary.plannerId !== req.userId && req.user?.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Only the trip planner can check joiners in.' });
      }

      const booking = await prisma.booking.findFirst({
        where: { id: bookingId, itineraryId, status: 'CONFIRMED' },
      });
      if (!booking) {
        return res.status(404).json({ error: 'Confirmed booking not found on this itinerary.' });
      }

      try {
        const checkIn = await prisma.tripCheckIn.create({
          data: {
            itineraryId,
            bookingId,
            checkedInById: req.userId,
            latitude: latitude != null ? parseFloat(latitude) : null,
            longitude: longitude != null ? parseFloat(longitude) : null,
            note: note?.trim() || null,
          },
        });

        await prisma.legalAuditLog.create({
          data: {
            actorUserId: req.userId,
            action: 'TRIP_CHECK_IN',
            subjectType: 'Booking',
            subjectId: bookingId,
            payload: { itineraryId, latitude: checkIn.latitude, longitude: checkIn.longitude },
            ipAddress: req.ip,
            userAgent: req.get('user-agent') || null,
          },
        });

        return res.status(201).json({ data: checkIn });
      } catch (e) {
        if (e.code === 'P2002') {
          return res.status(409).json({ error: 'This booking is already checked in.' });
        }
        throw e;
      }
    } catch (error) {
      logger.error('Trip check-in error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // GET /api/v1/itineraries/:itineraryId/check-ins — planner/admin view.
  static async listForItinerary(req, res) {
    try {
      const { itineraryId } = req.params;
      const itinerary = await prisma.itinerary.findUnique({ where: { id: itineraryId } });
      if (!itinerary) return res.status(404).json({ error: 'Itinerary not found.' });
      if (itinerary.plannerId !== req.userId && req.user?.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Forbidden.' });
      }

      const checkIns = await prisma.tripCheckIn.findMany({
        where: { itineraryId },
        orderBy: { checkedInAt: 'desc' },
        include: {
          booking: {
            include: {
              user: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
            },
          },
        },
      });
      return res.status(200).json({ data: checkIns });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // POST /api/v1/safety-reports/scan-suspensions
  // Helper: tallies substantiated CRITICAL safety reports per planner and
  // auto-suspends after 3. Idempotent — re-runs are safe.
  static async scanAndSuspend(req, res) {
    try {
      const offenders = await prisma.safetyReport.groupBy({
        by: ['targetUserId'],
        where: { severity: 'CRITICAL', status: 'RESOLVED' },
        _count: { _all: true },
      });

      const suspended = [];
      for (const row of offenders) {
        if (!row.targetUserId) continue;
        if ((row._count?._all ?? 0) < 3) continue;

        const user = await prisma.user.findUnique({
          where: { id: row.targetUserId },
          select: { id: true, role: true, suspendedAt: true },
        });
        if (!user || user.suspendedAt) continue;
        if (user.role !== 'PLANNER') continue;

        await prisma.user.update({
          where: { id: user.id },
          data: {
            suspendedAt: new Date(),
            suspendedById: req.userId,
            suspensionReason: `Auto-suspended: ${row._count._all} substantiated CRITICAL safety reports.`,
          },
        });
        await prisma.legalAuditLog.create({
          data: {
            actorUserId: req.userId,
            action: 'PLANNER_AUTO_SUSPENDED',
            subjectType: 'User',
            subjectId: user.id,
            payload: { reportCount: row._count._all },
            ipAddress: req.ip,
            userAgent: req.get('user-agent') || null,
          },
        });
        suspended.push(user.id);
      }

      return res.status(200).json({ data: { suspended, count: suspended.length } });
    } catch (error) {
      logger.error('Scan auto-suspend error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // GET /api/v1/planners/:plannerId/safety-score — public planner safety score.
  static async plannerSafetyScore(req, res) {
    try {
      const { plannerId } = req.params;
      const oneYearAgo = new Date(Date.now() - 365 * 24 * 3600 * 1000);

      const planner = await prisma.user.findUnique({
        where: { id: plannerId },
        select: { id: true, role: true, suspendedAt: true },
      });
      if (!planner || planner.role !== 'PLANNER') {
        return res.status(404).json({ error: 'Planner not found.' });
      }

      const [
        completedTrips,
        cancelledTrips,
        bookingsTotal,
        bookingsCancelled,
        criticalReports,
      ] = await Promise.all([
        prisma.itinerary.count({
          where: { plannerId, endDate: { lt: new Date(), gte: oneYearAgo }, status: 'PUBLISHED' },
        }),
        prisma.itinerary.count({
          where: { plannerId, status: 'CANCELLED', updatedAt: { gte: oneYearAgo } },
        }),
        prisma.booking.count({
          where: { itinerary: { plannerId }, createdAt: { gte: oneYearAgo } },
        }),
        prisma.booking.count({
          where: { itinerary: { plannerId }, status: 'CANCELLED', createdAt: { gte: oneYearAgo } },
        }),
        prisma.safetyReport.count({
          where: {
            targetUserId: plannerId,
            severity: { in: ['HIGH', 'CRITICAL'] },
            status: 'RESOLVED',
            createdAt: { gte: oneYearAgo },
          },
        }),
      ]);

      const incidentFreeRate = completedTrips > 0
        ? Math.max(0, 1 - (criticalReports / completedTrips))
        : null;
      const cancellationRate = bookingsTotal > 0 ? bookingsCancelled / bookingsTotal : 0;

      return res.status(200).json({
        data: {
          plannerId,
          suspended: !!planner.suspendedAt,
          windowDays: 365,
          completedTrips,
          cancelledTrips,
          bookings: { total: bookingsTotal, cancelled: bookingsCancelled, cancellationRate },
          incidentFreeRate,
          highOrCriticalReports: criticalReports,
        },
      });
    } catch (error) {
      logger.error('Planner safety score error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }
}

export default TripCheckInController;
