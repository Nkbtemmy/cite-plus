import prisma from '../database/prisma.js';
import logger from '../utils/logger.js';

class AdminController {
  static async getStats(req, res) {
    try {
      const [totalUsers, totalItineraries, totalBookings, publishedItineraries, totalReviews] = await Promise.all([
        prisma.user.count(),
        prisma.itinerary.count(),
        prisma.booking.count(),
        prisma.itinerary.count({ where: { status: 'PUBLISHED' } }),
        prisma.review.count(),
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
          stats: { totalUsers, totalItineraries, totalBookings, publishedItineraries, totalReviews },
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

      const data = { status };
      if (status === 'CONFIRMED') data.confirmedAt = new Date();
      if (status === 'CANCELLED') data.cancelledAt = new Date();

      const booking = await prisma.booking.update({
        where: { id: bookingId },
        data,
        include: {
          user: { select: { firstName: true, lastName: true, email: true } },
          itinerary: { select: { title: true } },
        },
      });

      return res.status(200).json({ message: 'Booking status updated.', data: booking });
    } catch (error) {
      if (error.code === 'P2025') {
        return res.status(404).json({ error: 'Booking not found.' });
      }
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

      const itinerary = await prisma.itinerary.update({
        where: { id: itineraryId },
        data: { status: 'PUBLISHED', publishedAt: new Date() },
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
