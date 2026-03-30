import express from 'express';
import rateLimit from 'express-rate-limit';
import UserController from '../controllers/user.js';
import AuthMiddleware from '../middlewares/checker.js';
import { signUpSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema } from '../validators/user.js';

const router = express.Router();

// Stricter rate limiting for authentication endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts, please try again later.' }
});

const passwordLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 3,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many password reset attempts, please try again later.' }
});

// Public routes
router.post('/signup', authLimiter, signUpSchema, UserController.signup);
router.post('/login', authLimiter, loginSchema, AuthMiddleware.userExists, AuthMiddleware.isVerified, UserController.login);
router.put('/email-verification/:token', AuthMiddleware.verifyEmailToken, UserController.emailVerification);
router.post('/forgot-password', passwordLimiter, forgotPasswordSchema, AuthMiddleware.userExists, UserController.forgotPassword);
router.put('/reset-password/:token', AuthMiddleware.verifyEmailToken, resetPasswordSchema, UserController.resetPassword);

// Protected routes
router.post('/logout', AuthMiddleware.authenticate, UserController.logout);
router.get('/profile', AuthMiddleware.authenticate, UserController.getProfile);
router.patch('/profile', AuthMiddleware.authenticate, UserController.updateProfile);

export default router;
