import express from 'express';
import ItineraryController from '../controllers/itinerary.js';
import ItineraryReviewController from '../controllers/itineraryReview.js';
import PricingTierController from '../controllers/pricingTier.js';
import VehicleController from '../controllers/vehicle.js';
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

// ── Phase 1 — Admin review workflow ──────────────────────────────
router.post(
  '/itineraries/:itineraryId/submit-for-review',
  AuthMiddleware.authenticate,
  AuthMiddleware.isPlanner,
  AuthMiddleware.isOwnerOfItinerary,
  ItineraryReviewController.submitForReview,
);

router.get(
  '/admin/itineraries/pending-review',
  AuthMiddleware.authenticate,
  AuthMiddleware.isAdmin,
  ItineraryReviewController.listPendingReview,
);

router.post(
  '/admin/itineraries/:itineraryId/review',
  AuthMiddleware.authenticate,
  AuthMiddleware.isAdmin,
  ItineraryReviewController.reviewItinerary,
);

// ── Phase 2 — Pricing tiers ──────────────────────────────────────
router.get('/itineraries/:itineraryId/pricing-tiers', PricingTierController.list);
router.post(
  '/itineraries/:itineraryId/pricing-tiers',
  AuthMiddleware.authenticate,
  AuthMiddleware.isPlanner,
  AuthMiddleware.isOwnerOfItinerary,
  PricingTierController.create,
);
router.patch(
  '/itineraries/:itineraryId/pricing-tiers/:tierId',
  AuthMiddleware.authenticate,
  AuthMiddleware.isPlanner,
  AuthMiddleware.isOwnerOfItinerary,
  PricingTierController.update,
);
router.delete(
  '/itineraries/:itineraryId/pricing-tiers/:tierId',
  AuthMiddleware.authenticate,
  AuthMiddleware.isPlanner,
  AuthMiddleware.isOwnerOfItinerary,
  PricingTierController.remove,
);

// ── Phase 2 — Vehicle assignment ─────────────────────────────────
router.post(
  '/itineraries/:itineraryId/vehicle',
  AuthMiddleware.authenticate,
  AuthMiddleware.isPlanner,
  AuthMiddleware.isOwnerOfItinerary,
  VehicleController.assignToItinerary,
);

export default router;
