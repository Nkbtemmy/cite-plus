import express from 'express';
import PlannerApplicationController from '../controllers/plannerApplication.js';
import AuthMiddleware from '../middlewares/checker.js';

const router = express.Router();

// ── User routes (must be logged in) ──────────────────────────────
router.post(
  '/planner/apply',
  AuthMiddleware.authenticate,
  PlannerApplicationController.apply,
);

router.get(
  '/planner/my-application',
  AuthMiddleware.authenticate,
  PlannerApplicationController.getMyApplication,
);

// ── Admin routes ──────────────────────────────────────────────────
router.get(
  '/admin/planner-applications',
  AuthMiddleware.authenticate,
  AuthMiddleware.isAdmin,
  PlannerApplicationController.getApplications,
);

router.patch(
  '/admin/planner-applications/:applicationId/approve',
  AuthMiddleware.authenticate,
  AuthMiddleware.isAdmin,
  PlannerApplicationController.approveApplication,
);

router.patch(
  '/admin/planner-applications/:applicationId/reject',
  AuthMiddleware.authenticate,
  AuthMiddleware.isAdmin,
  PlannerApplicationController.rejectApplication,
);

export default router;
