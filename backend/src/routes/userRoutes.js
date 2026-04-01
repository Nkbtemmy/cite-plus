import express from 'express';
import UserController from '../controllers/user.js';
import AuthMiddleware from '../middlewares/checker.js';
import { signUpSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema, plannerApplicationSchema } from '../validators/user.js';

const router = express.Router();

// Public routes
router.post('/signup', signUpSchema, UserController.signup);
router.post('/login', loginSchema, UserController.login);
router.put('/email-verification/:token', AuthMiddleware.verifyEmailToken, UserController.emailVerification);
router.post('/forgot-password', forgotPasswordSchema, UserController.forgotPassword);
router.put('/reset-password/:token', AuthMiddleware.verifyPasswordResetToken, UserController.resetPassword);

// Protected routes
router.post('/logout', AuthMiddleware.authenticate, UserController.logout);
router.get('/profile', AuthMiddleware.authenticate, UserController.getProfile);
router.patch('/profile', AuthMiddleware.authenticate, UserController.updateProfile);

// Planner application routes
router.post('/planner-applications', AuthMiddleware.authenticate, plannerApplicationSchema, UserController.createPlannerApplication);
router.get('/planner-applications/me', AuthMiddleware.authenticate, UserController.getMyPlannerApplication);

export default router;
