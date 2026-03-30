import prisma from '../database/prisma.js';
import logger from '../utils/logger.js';

class BookingController {
  static async create(req, res) {
    try {
      const { itineraryId } = req.params;
      const { numberOfParticipants = 1, specialRequests } = req.body;

      const itinerary = await prisma.itinerary.findUnique({ where: { id: itineraryId } });
      if (!itinerary) {
        return res.status(404).json({ error: 'Itinerary not found.' });
      }
      if (itinerary.status !== 'PUBLISHED') {
        return res.status(400).json({ error: 'This itinerary is not available for booking.' });
      }

      const existing = await prisma.booking.findUnique({
        where: { userId_itineraryId: { userId: req.userId, itineraryId } },
      });
      if (existing && existing.status !== 'CANCELLED') {
        return res.status(400).json({ error: 'You have already booked this itinerary.' });
      }

      const totalPrice = parseFloat(itinerary.price) * parseInt(numberOfParticipants);

      const booking = await prisma.booking.create({
        data: {
          userId: req.userId,
          itineraryId,
          numberOfParticipants: parseInt(numberOfParticipants),
          totalPrice,
          specialRequests: specialRequests || null,
          status: 'PENDING',
        },
        include: {
          itinerary: {
            select: { id: true, title: true, location: true, imageUrl: true, startDate: true, endDate: true },
          },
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

      await prisma.booking.update({
        where: { id: bookingId },
        data: { status: 'CANCELLED', cancelledAt: new Date() },
      });

      return res.status(200).json({ message: 'Booking cancelled successfully.' });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }
}

export default BookingController;
