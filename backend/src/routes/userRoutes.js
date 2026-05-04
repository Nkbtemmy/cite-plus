import express from 'express';
import UserController from '../controllers/user.js';
import AuthMiddleware from '../middlewares/checker.js';
import {
  signUpSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  resendVerificationSchema,
  plannerApplicationSchema,
} from '../validators/user.js';

const router = express.Router();

// ── Public auth ──────────────────────────────────────────
router.post('/signup',                 signUpSchema,             UserController.signup);
router.post('/login',                  loginSchema,              UserController.login);
router.post('/forgot-password',        forgotPasswordSchema,     UserController.forgotPassword);
router.post('/resend-verification',    resendVerificationSchema, UserController.resendVerification);

// Token-based — lookup by hashed token in the controller
router.get('/verify-email/:token',     UserController.verifyEmail);
router.put('/reset-password/:token',   resetPasswordSchema,      UserController.resetPassword);

// ── Protected ───────────────────────────────────────────
router.post('/logout',                 AuthMiddleware.authenticate, UserController.logout);
router.get('/profile',                 AuthMiddleware.authenticate, UserController.getProfile);
router.patch('/profile',               AuthMiddleware.authenticate, UserController.updateProfile);

// ── Planner application ─────────────────────────────────
router.post('/planner-applications',
  AuthMiddleware.authenticate,
  plannerApplicationSchema,
  UserController.createPlannerApplication
);
router.get('/planner-applications/me',
  AuthMiddleware.authenticate,
  UserController.getMyPlannerApplication
);

// ── Health (no auth) ────────────────────────────────────
router.get('/mailer/health', UserController.mailerHealth);

export default router;
