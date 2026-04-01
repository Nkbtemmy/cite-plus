import express from 'express';
import AdminController from '../controllers/admin.js';
import AuthMiddleware from '../middlewares/checker.js';

const router = express.Router();

// All admin routes require authentication + admin role
router.use(AuthMiddleware.authenticate, AuthMiddleware.isAdmin);

router.get('/admin/stats', AdminController.getStats);

// User management
router.get('/admin/users', AdminController.getUsers);
router.patch('/admin/users/:userId/role', AdminController.updateUserRole);
router.delete('/admin/users/:userId', AdminController.deleteUser);

// Itinerary management
router.get('/admin/itineraries', AdminController.getAllItineraries);
router.patch('/admin/itineraries/:itineraryId/publish', AdminController.publishItinerary);
router.patch('/admin/itineraries/:itineraryId/archive', AdminController.archiveItinerary);

// Booking management
router.get('/admin/bookings', AdminController.getAllBookings);
router.patch('/admin/bookings/:bookingId/status', AdminController.updateBookingStatus);

// Planner application management (list + status counts)
router.get('/admin/planner-applications', AdminController.getPlannerApplications);
// Approve/reject handled by plannerApplicationRoutes.js (registered after this router)

export default router;
