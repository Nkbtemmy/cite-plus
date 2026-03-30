import express from 'express';
import ItineraryController from '../controllers/itinerary.js';
import BookingController from '../controllers/booking.js';
import AuthMiddleware from '../middlewares/checker.js';

const router = express.Router();

// Public routes
router.get('/itineraries/public', ItineraryController.getPublic);
router.get('/itineraries/public/:itineraryId', ItineraryController.getOnePublic);

// Protected routes
router.post('/itineraries', AuthMiddleware.authenticate, AuthMiddleware.isPlanner, ItineraryController.create);
router.get('/itineraries', AuthMiddleware.authenticate, ItineraryController.getAll);
router.get('/itineraries/:itineraryId', AuthMiddleware.authenticate, AuthMiddleware.isOwnerOfItinerary, ItineraryController.getOne);
router.patch('/itineraries/:itineraryId', AuthMiddleware.authenticate, AuthMiddleware.isOwnerOfItinerary, ItineraryController.update);
router.delete('/itineraries/:itineraryId', AuthMiddleware.authenticate, AuthMiddleware.isOwnerOfItinerary, ItineraryController.delete);

// Reviews
router.post('/itineraries/:itineraryId/reviews', AuthMiddleware.authenticate, ItineraryController.addReview);

// Booking (join an itinerary)
router.post('/itineraries/:itineraryId/book', AuthMiddleware.authenticate, BookingController.create);

export default router;
