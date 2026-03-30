import express from 'express';
import ActivityController from '../controllers/activity.js';
import AuthMiddleware from '../middlewares/checker.js';
import { createActivitySchema, subscribeActivitySchema } from '../validators/itinerary.js';

const router = express.Router();

// Public routes
router.get('/activities', ActivityController.getAll);
router.get('/activities/types', ActivityController.getTypes);

// Protected routes - static paths must come before dynamic :activityId
router.get('/activities/my-subscriptions', AuthMiddleware.authenticate, ActivityController.getMySubscriptions);

router.get('/activities/:activityId', ActivityController.getOne);

// Protected routes - Event planner actions
router.post('/activities', AuthMiddleware.authenticate, AuthMiddleware.isCreator, createActivitySchema, ActivityController.create);
router.patch('/activities/:activityId', AuthMiddleware.authenticate, AuthMiddleware.isOwnerOfActivity, ActivityController.update);
router.delete('/activities/:activityId', AuthMiddleware.authenticate, AuthMiddleware.isOwnerOfActivity, ActivityController.delete);
router.get('/activities/:activityId/subscribers', AuthMiddleware.authenticate, AuthMiddleware.isOwnerOfActivity, ActivityController.getSubscribers);

// Protected routes - User subscription actions
router.post('/activities/:activityId/subscribe', AuthMiddleware.authenticate, subscribeActivitySchema, ActivityController.subscribe);
router.delete('/activities/:activityId/unsubscribe', AuthMiddleware.authenticate, ActivityController.unsubscribe);

export default router;
