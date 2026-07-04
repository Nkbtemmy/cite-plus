import prisma from '../database/prisma.js';
import logger from '../utils/logger.js';
import { vehicleExpiryIssues } from './vehicle.js';

class AdminController {
  static async getStats(req, res) {
    try {
      const [totalUsers, totalItineraries, totalBookings, publishedItineraries, totalReviews, pendingApplications] = await Promise.all([
        prisma.user.count(),
        prisma.itinerary.count(),
        prisma.booking.count(),
        prisma.itinerary.count({ where: { status: 'PUBLISHED' } }),
        prisma.review.count(),
        prisma.plannerApplication.count({ where: { status: 'PENDING' } }),
      ]);

      const recentBookings = await prisma.booking.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { firstName: true, lastName: true, email: true } },
          itinerary: { select: { title: true, location: true } },
        },
      });

      const recentItineraries = await prisma.itinerary.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          planner: { select: { firstName: true, lastName: true } },
          _count: { select: { bookings: true } },
        },
      });

      return res.status(200).json({
        data: {
          stats: { totalUsers, totalItineraries, totalBookings, publishedItineraries, totalReviews, pendingApplications },
          recentBookings,
          recentItineraries,
        },
      });
    } catch (error) {
      logger.error('Admin stats error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async getUsers(req, res) {
    try {
      const { page = 1, limit = 20, role, search } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);

      const where = {};
      if (role) where.role = role.toUpperCase();
      if (search) {
        where.OR = [
          { firstName: { contains: search, mode: 'insensitive' } },
          { lastName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
        ];
      }

      const [users, total] = await Promise.all([
        prisma.user.findMany({
          where,
          skip,
          take: parseInt(limit),
          select: {
            id: true, email: true, firstName: true, lastName: true, phone: true,
            role: true, isVerified: true, createdAt: true, profileImage: true,
            _count: { select: { bookings: true, createdItineraries: true, reviews: true } },
          },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.user.count({ where }),
      ]);

      return res.status(200).json({ data: users, total, page: parseInt(page) });
    } catch (error) {
      logger.error('Admin getUsers error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async updateUserRole(req, res) {
    try {
      const { userId } = req.params;
      const { role } = req.body;

      if (!['USER', 'PLANNER', 'ADMIN'].includes(role)) {
        return res.status(400).json({ error: 'Invalid role. Must be USER, PLANNER, or ADMIN.' });
      }

      // Prevent self-demotion
      if (userId === req.userId && role !== 'ADMIN') {
        return res.status(400).json({ error: 'Cannot change your own admin role.' });
      }

      const user = await prisma.user.update({
        where: { id: userId },
        data: { role },
        select: { id: true, email: true, firstName: true, lastName: true, role: true },
      });

      return res.status(200).json({ message: 'User role updated.', data: user });
    } catch (error) {
      if (error.code === 'P2025') {
        return res.status(404).json({ error: 'User not found.' });
      }
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async deleteUser(req, res) {
    try {
      const { userId } = req.params;

      if (userId === req.userId) {
        return res.status(400).json({ error: 'Cannot delete your own account.' });
      }

      await prisma.user.delete({ where: { id: userId } });
      return res.status(200).json({ message: 'User deleted.' });
    } catch (error) {
      if (error.code === 'P2025') {
        return res.status(404).json({ error: 'User not found.' });
      }
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async getAllBookings(req, res) {
    try {
      const { page = 1, limit = 20, status } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);

      const where = {};
      if (status) where.status = status.toUpperCase();

      const [bookings, total] = await Promise.all([
        prisma.booking.findMany({
          where,
          skip,
          take: parseInt(limit),
          orderBy: { createdAt: 'desc' },
          include: {
            user: { select: { id: true, firstName: true, lastName: true, email: true } },
            itinerary: { select: { id: true, title: true, location: true, price: true } },
          },
        }),
        prisma.booking.count({ where }),
      ]);

      return res.status(200).json({ data: bookings, total, page: parseInt(page) });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async updateBookingStatus(req, res) {
    try {
      const { bookingId } = req.params;
      const { status } = req.body;

      if (!['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status.' });
      }

      const existing = await prisma.booking.findUnique({ where: { id: bookingId } });
      if (!existing) {
        return res.status(404).json({ error: 'Booking not found.' });
      }

      // participantCount tracks confirmed seats only. Adjust on transitions
      // crossing the CONFIRMED boundary in either direction.
      const seats = existing.seatCount || existing.numberOfParticipants;
      let participantDelta = 0;
      if (existing.status !== 'CONFIRMED' && status === 'CONFIRMED') {
        participantDelta = +seats;
      } else if (existing.status === 'CONFIRMED' && status !== 'CONFIRMED') {
        participantDelta = -seats;
      }

      const data = { status };
      if (status === 'CONFIRMED') data.confirmedAt = new Date();
      if (status === 'CANCELLED') data.cancelledAt = new Date();

      const booking = await prisma.$transaction(async (tx) => {
        const b = await tx.booking.update({
          where: { id: bookingId },
          data,
          include: {
            user: { select: { firstName: true, lastName: true, email: true } },
            itinerary: { select: { title: true } },
          },
        });
        if (participantDelta !== 0) {
          await tx.itinerary.update({
            where: { id: existing.itineraryId },
            data: { participantCount: { increment: participantDelta } },
          });
        }
        return b;
      });

      return res.status(200).json({ message: 'Booking status updated.', data: booking });
    } catch (error) {
      if (error.code === 'P2025') {
        return res.status(404).json({ error: 'Booking not found.' });
      }
      logger.error('Update booking status error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async getPlannerApplications(req, res) {
    try {
      const { page = 1, limit = 100, status, search } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);
      const where = {};

      if (status) where.status = status.toUpperCase();
      if (search) {
        where.OR = [
          { user: { firstName: { contains: search, mode: 'insensitive' } } },
          { user: { lastName: { contains: search, mode: 'insensitive' } } },
          { user: { email: { contains: search, mode: 'insensitive' } } },
          { specializations: { has: search } },
          { regionsOfOperation: { has: search } },
        ];
      }

      const [applications, total, pending, approved, rejected] = await Promise.all([
        prisma.plannerApplication.findMany({
          where,
          skip,
          take: parseInt(limit),
          orderBy: { createdAt: 'desc' },
          include: {
            user: { select: { id: true, firstName: true, lastName: true, email: true, phone: true, role: true } },
            reviewedBy: { select: { firstName: true, lastName: true } },
          },
        }),
        prisma.plannerApplication.count({ where }),
        prisma.plannerApplication.count({ where: { status: 'PENDING' } }),
        prisma.plannerApplication.count({ where: { status: 'APPROVED' } }),
        prisma.plannerApplication.count({ where: { status: 'REJECTED' } }),
      ]);

      return res.status(200).json({
        data: applications,
        total,
        page: parseInt(page),
        counts: { pending, approved, rejected },
      });
    } catch (error) {
      logger.error('Admin getPlannerApplications error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async reviewPlannerApplication(req, res) {
    try {
      const { applicationId } = req.params;
      const { status, reviewNotes } = req.body;

      if (!['APPROVED', 'REJECTED'].includes(status?.toUpperCase())) {
        return res.status(400).json({ error: 'Status must be APPROVED or REJECTED.' });
      }

      const updated = await prisma.plannerApplication.update({
        where: { id: applicationId },
        data: {
          status: status.toUpperCase(),
          reviewNotes: reviewNotes || null,
          reviewedById: req.userId,
          reviewedAt: new Date(),
        },
        include: { user: true },
      });

      if (updated.status === 'APPROVED' && updated.user.role !== 'PLANNER') {
        await prisma.user.update({ where: { id: updated.userId }, data: { role: 'PLANNER' } });
      }

      return res.status(200).json({ message: `Application ${status.toLowerCase()} successfully.`, data: updated });
    } catch (error) {
      if (error.code === 'P2025') {
        return res.status(404).json({ error: 'Planner application not found.' });
      }
      logger.error('Admin reviewPlannerApplication error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async getAllItineraries(req, res) {
    try {
      const { page = 1, limit = 20, status, plannerId } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);

      const where = {};
      if (status) where.status = status.toUpperCase();
      if (plannerId) where.plannerId = plannerId;

      const [itineraries, total] = await Promise.all([
        prisma.itinerary.findMany({
          where,
          skip,
          take: parseInt(limit),
          orderBy: { createdAt: 'desc' },
          include: {
            planner: { select: { id: true, firstName: true, lastName: true, email: true } },
            _count: { select: { bookings: true, reviews: true } },
          },
        }),
        prisma.itinerary.count({ where }),
      ]);

      return res.status(200).json({ data: itineraries, total, page: parseInt(page) });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async publishItinerary(req, res) {
    try {
      const { itineraryId } = req.params;

      // Admin force-publish is allowed, but must follow the review approval.
      const existing = await prisma.itinerary.findUnique({
        where: { id: itineraryId },
        select: {
          reviewStatus: true, requiresVehicle: true, vehicleId: true,
          vehicle: true,
        },
      });
      if (!existing) {
        return res.status(404).json({ error: 'Itinerary not found.' });
      }
      if (existing.reviewStatus !== 'APPROVED') {
        return res.status(400).json({
          error: 'Cannot publish — itinerary has not been review-approved yet.',
          reviewStatus: existing.reviewStatus,
        });
      }
      if (existing.requiresVehicle) {
        const issues = vehicleExpiryIssues(existing.vehicle);
        if (issues.length) {
          return res.status(400).json({
            error: `Cannot publish — vehicle issue(s): ${issues.join('; ')}.`,
          });
        }
      }

      const unconfirmedSponsorships = await prisma.sponsorship.count({
        where: { itineraryId, status: { in: ['PENDING', 'DECLINED', 'WITHDRAWN'] } },
      });
      if (unconfirmedSponsorships > 0) {
        return res.status(400).json({
          error: `Cannot publish — ${unconfirmedSponsorships} sponsorship(s) are not CONFIRMED.`,
        });
      }

      const itinerary = await prisma.itinerary.update({
        where: { id: itineraryId },
        data: { status: 'PUBLISHED', publishedAt: new Date() },
      });

      await prisma.legalAuditLog.create({
        data: {
          actorUserId: req.userId,
          action: 'ITINERARY_PUBLISHED',
          subjectType: 'Itinerary',
          subjectId: itineraryId,
          payload: {},
          ipAddress: req.ip,
          userAgent: req.get('user-agent') || null,
        },
      });

      return res.status(200).json({ message: 'Itinerary published.', data: itinerary });
    } catch (error) {
      if (error.code === 'P2025') {
        return res.status(404).json({ error: 'Itinerary not found.' });
      }
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async archiveItinerary(req, res) {
    try {
      const { itineraryId } = req.params;

      const itinerary = await prisma.itinerary.update({
        where: { id: itineraryId },
        data: { status: 'ARCHIVED' },
      });

      return res.status(200).json({ message: 'Itinerary archived.', data: itinerary });
    } catch (error) {
      if (error.code === 'P2025') {
        return res.status(404).json({ error: 'Itinerary not found.' });
      }
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }
}

export default AdminController;
