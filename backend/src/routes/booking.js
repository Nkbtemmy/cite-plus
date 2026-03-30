import express from 'express';
import BookingController from '../controllers/booking.js';
import AuthMiddleware from '../middlewares/checker.js';

const router = express.Router();

router.get('/bookings/my', AuthMiddleware.authenticate, BookingController.getMyBookings);
router.delete('/bookings/:bookingId/cancel', AuthMiddleware.authenticate, BookingController.cancelBooking);

export default router;
