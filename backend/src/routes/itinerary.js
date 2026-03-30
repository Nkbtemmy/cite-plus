import express from 'express';
import ItineraryController from '../controllers/itinerary.js';
import EventController from '../controllers/event.js';
import AuthMiddleware from '../middlewares/checker.js';
import { createItinerarySchema, createEventSchema } from '../validators/itinerary.js';

const router = express.Router();

// Itinerary routes
router.post('/itineraries', AuthMiddleware.authenticate, AuthMiddleware.isCreator, createItinerarySchema, ItineraryController.create);
router.get('/itineraries', AuthMiddleware.authenticate, ItineraryController.getAll);
router.get('/itineraries/public', ItineraryController.getPublic);
router.get('/itineraries/:itineraryId', AuthMiddleware.authenticate, AuthMiddleware.isOwnerOfItinerary, ItineraryController.getOne);
router.patch('/itineraries/:itineraryId', AuthMiddleware.authenticate, AuthMiddleware.isOwnerOfItinerary, ItineraryController.update);
router.delete('/itineraries/:itineraryId', AuthMiddleware.authenticate, AuthMiddleware.isOwnerOfItinerary, ItineraryController.delete);

// Event routes (nested under itineraries)
router.post('/itinerary/:itineraryId/events', AuthMiddleware.authenticate, AuthMiddleware.isOwnerOfItinerary, createEventSchema, EventController.create);
router.get('/events', AuthMiddleware.authenticate, EventController.getAll);
router.patch('/events/:eventId', AuthMiddleware.authenticate, AuthMiddleware.isOwnerOfEvent, EventController.update);
router.delete('/events/:eventId', AuthMiddleware.authenticate, AuthMiddleware.isOwnerOfEvent, EventController.delete);

export default router;