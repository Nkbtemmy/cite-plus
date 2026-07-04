import express from 'express';
import rateLimit from 'express-rate-limit';
import AuthMiddleware from '../middlewares/checker.js';
import LegalDocumentController from '../controllers/legalDocument.js';
import SafetyReportController  from '../controllers/safetyReport.js';
import UserSafetyController    from '../controllers/userSafety.js';

const router = express.Router();

// OTP rate limit — phone codes are a common SMS-bombing target.
const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many OTP requests. Try again later.' },
});

// ── Public: legal documents (read) ───────────────────────────────
router.get('/legal/documents',         LegalDocumentController.listDocuments);
router.get('/legal/documents/:slug',   LegalDocumentController.getDocumentBySlug);

// ── Authenticated user: safety profile + reports ─────────────────
router.put(
  '/user/safety/emergency-contact',
  AuthMiddleware.authenticate,
  UserSafetyController.updateEmergencyContact,
);
router.put(
  '/user/safety/date-of-birth',
  AuthMiddleware.authenticate,
  UserSafetyController.updateDateOfBirth,
);
router.post(
  '/user/safety/phone/request-otp',
  AuthMiddleware.authenticate,
  otpLimiter,
  UserSafetyController.requestPhoneOtp,
);
router.post(
  '/user/safety/phone/verify',
  AuthMiddleware.authenticate,
  UserSafetyController.verifyPhoneOtp,
);
router.get(
  '/user/safety/profile-readiness',
  AuthMiddleware.authenticate,
  UserSafetyController.profileReadiness,
);

router.post(
  '/safety/reports',
  AuthMiddleware.authenticate,
  SafetyReportController.fileReport,
);
router.get(
  '/safety/my-reports',
  AuthMiddleware.authenticate,
  SafetyReportController.listMyReports,
);

// ── Admin ────────────────────────────────────────────────────────
router.post(
  '/admin/legal/documents',
  AuthMiddleware.authenticate,
  AuthMiddleware.isAdmin,
  LegalDocumentController.createDocument,
);
router.post(
  '/admin/legal/documents/:documentId/versions',
  AuthMiddleware.authenticate,
  AuthMiddleware.isAdmin,
  LegalDocumentController.publishVersion,
);
router.get(
  '/admin/legal/documents/:documentId/versions',
  AuthMiddleware.authenticate,
  AuthMiddleware.isAdmin,
  LegalDocumentController.listVersions,
);

router.get(
  '/admin/safety/reports',
  AuthMiddleware.authenticate,
  AuthMiddleware.isAdmin,
  SafetyReportController.listReports,
);
router.patch(
  '/admin/safety/reports/:reportId',
  AuthMiddleware.authenticate,
  AuthMiddleware.isAdmin,
  SafetyReportController.updateReport,
);

export default router;
