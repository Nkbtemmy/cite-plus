import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { signToken } from '../utility/jwt.js';
import {
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendWelcomeEmail,
  mailerStatus,
} from '../utility/mailer.js';
import prisma from '../database/prisma.js';
import logger from '../utils/logger.js';

const VERIFICATION_TTL_MS    = 24 * 60 * 60 * 1000; // 24 hours
const PASSWORD_RESET_TTL_MS  = 30 * 60 * 1000;      // 30 minutes
const REQUIRE_VERIFICATION   = process.env.REQUIRE_EMAIL_VERIFICATION !== 'false';

const generateRawToken = () => crypto.randomBytes(32).toString('hex');
const hashToken = (raw) => crypto.createHash('sha256').update(raw).digest('hex');

const safeUser = (u) => ({
  id: u.id,
  firstName: u.firstName,
  lastName: u.lastName,
  email: u.email,
  phone: u.phone,
  role: u.role,
  isVerified: u.isVerified,
  profileImage: u.profileImage,
});

class UserController {
  // ───────────────────────────────────────────────────────
  // SIGNUP
  // ───────────────────────────────────────────────────────
  static async signup(req, res) {
    try {
      const { firstName, lastName, email, password, phone } = req.body;

      if (!email || !password || !firstName || !lastName) {
        return res.status(400).json({ error: 'firstName, lastName, email, and password are required.' });
      }

      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) {
        return res.status(409).json({ error: 'Email is already in use.' });
      }

      const hashedPassword = await bcrypt.hash(password, 12);

      // Verification token — store the SHA-256 hash, send the raw token via email.
      const rawToken    = generateRawToken();
      const tokenHash   = hashToken(rawToken);
      const expiresAt   = new Date(Date.now() + VERIFICATION_TTL_MS);

      const user = await prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          firstName,
          lastName,
          phone: phone || null,
          role: 'USER',
          isVerified: !REQUIRE_VERIFICATION,
          verificationToken: REQUIRE_VERIFICATION ? tokenHash : null,
          verificationTokenExpiresAt: REQUIRE_VERIFICATION ? expiresAt : null,
        },
      });

      // Fire the email — don't block signup if it fails (we'll let the user
      // request a resend), but log the error.
      if (REQUIRE_VERIFICATION) {
        try {
          await sendVerificationEmail(user, rawToken);
        } catch (err) {
          logger.error('Failed to send verification email', { email, message: err.message });
        }
      }

      // If verification is required, return a "check your inbox" payload
      // (no auth token yet). Otherwise issue an auth token immediately.
      if (REQUIRE_VERIFICATION) {
        return res.status(201).json({
          status: 201,
          message: 'Account created. Please check your email to verify your account.',
          requiresVerification: true,
          user: safeUser(user),
        });
      }

      const token = signToken({ id: user.id, email: user.email, role: user.role });
      return res.status(201).json({
        status: 201,
        message: 'Account created successfully.',
        token,
        user: safeUser(user),
      });
    } catch (error) {
      logger.error('Signup error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // ───────────────────────────────────────────────────────
  // LOGIN
  // ───────────────────────────────────────────────────────
  static async login(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
      }

      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }

      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }

      if (REQUIRE_VERIFICATION && !user.isVerified) {
        return res.status(403).json({
          error: 'Please verify your email before signing in.',
          code: 'EMAIL_NOT_VERIFIED',
        });
      }

      const token = signToken({ id: user.id, email: user.email, role: user.role });
      return res.status(200).json({
        status: 200,
        message: 'Login successful.',
        token,
        user: safeUser(user),
      });
    } catch (error) {
      logger.error('Login error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async logout(_req, res) {
    return res.status(200).json({ message: 'Logged out successfully.' });
  }

  // ───────────────────────────────────────────────────────
  // EMAIL VERIFICATION
  // ───────────────────────────────────────────────────────
  static async verifyEmail(req, res) {
    try {
      const { token } = req.params;
      if (!token) return res.status(400).json({ error: 'Verification token is required.' });

      const tokenHash = hashToken(token);
      const user = await prisma.user.findUnique({ where: { verificationToken: tokenHash } });

      if (!user) {
        return res.status(400).json({ error: 'Invalid or already-used verification link.' });
      }
      if (user.verificationTokenExpiresAt && user.verificationTokenExpiresAt < new Date()) {
        return res.status(400).json({
          error: 'Verification link has expired. Please request a new one.',
          code: 'TOKEN_EXPIRED',
        });
      }

      const updated = await prisma.user.update({
        where: { id: user.id },
        data: {
          isVerified: true,
          verificationToken: null,
          verificationTokenExpiresAt: null,
        },
      });

      // Fire-and-forget welcome email
      sendWelcomeEmail(updated).catch(() => {});

      const authToken = signToken({ id: updated.id, email: updated.email, role: updated.role });
      return res.status(200).json({
        message: 'Email verified! You are now signed in.',
        token: authToken,
        user: safeUser(updated),
      });
    } catch (error) {
      logger.error('Email verification error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async resendVerification(req, res) {
    try {
      const { email } = req.body;
      if (!email) return res.status(400).json({ error: 'Email is required.' });

      const user = await prisma.user.findUnique({ where: { email } });

      // Always 200 to avoid leaking which emails are registered.
      const okPayload = {
        message: 'If that email is registered and unverified, a new verification link has been sent.',
      };

      if (!user || user.isVerified) return res.status(200).json(okPayload);

      const rawToken  = generateRawToken();
      const tokenHash = hashToken(rawToken);
      const expiresAt = new Date(Date.now() + VERIFICATION_TTL_MS);

      await prisma.user.update({
        where: { id: user.id },
        data: { verificationToken: tokenHash, verificationTokenExpiresAt: expiresAt },
      });

      try {
        await sendVerificationEmail(user, rawToken);
      } catch (err) {
        logger.error('Failed to resend verification email', { email, message: err.message });
      }

      return res.status(200).json(okPayload);
    } catch (error) {
      logger.error('Resend verification error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // ───────────────────────────────────────────────────────
  // FORGOT PASSWORD
  // ───────────────────────────────────────────────────────
  static async forgotPassword(req, res) {
    try {
      const { email } = req.body;
      if (!email) return res.status(400).json({ error: 'Email is required.' });

      const user = await prisma.user.findUnique({ where: { email } });

      const okPayload = {
        message: 'If that email exists, a reset link has been sent.',
      };

      if (!user) {
        // Don't reveal whether the email is registered.
        return res.status(200).json(okPayload);
      }

      const rawToken  = generateRawToken();
      const tokenHash = hashToken(rawToken);
      const expiresAt = new Date(Date.now() + PASSWORD_RESET_TTL_MS);

      await prisma.user.update({
        where: { id: user.id },
        data: {
          passwordResetToken: tokenHash,
          passwordResetTokenExpiresAt: expiresAt,
        },
      });

      try {
        await sendPasswordResetEmail(user, rawToken);
      } catch (err) {
        logger.error('Failed to send password reset email', { email, message: err.message });
      }

      return res.status(200).json(okPayload);
    } catch (error) {
      logger.error('Forgot password error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // ───────────────────────────────────────────────────────
  // RESET PASSWORD
  // ───────────────────────────────────────────────────────
  static async resetPassword(req, res) {
    try {
      const { token } = req.params;
      const { password, confirmPassword } = req.body;

      if (!token) return res.status(400).json({ error: 'Reset token is required.' });
      if (!password || password.length < 8) {
        return res.status(422).json({ error: 'Password must be at least 8 characters.' });
      }
      if (password !== confirmPassword) {
        return res.status(422).json({ error: "Passwords don't match." });
      }

      const tokenHash = hashToken(token);
      const user = await prisma.user.findUnique({ where: { passwordResetToken: tokenHash } });

      if (!user) {
        return res.status(400).json({ error: 'Invalid or already-used reset link.' });
      }
      if (user.passwordResetTokenExpiresAt && user.passwordResetTokenExpiresAt < new Date()) {
        return res.status(400).json({
          error: 'Reset link has expired. Please request a new one.',
          code: 'TOKEN_EXPIRED',
        });
      }

      const hashedPassword = await bcrypt.hash(password, 12);
      const updated = await prisma.user.update({
        where: { id: user.id },
        data: {
          password: hashedPassword,
          passwordResetToken: null,
          passwordResetTokenExpiresAt: null,
          isVerified: true, // anyone who has email access is implicitly verified
        },
      });

      const authToken = signToken({ id: updated.id, email: updated.email, role: updated.role });
      return res.status(200).json({
        message: 'Password reset successfully. You are now signed in.',
        token: authToken,
        user: safeUser(updated),
      });
    } catch (error) {
      logger.error('Reset password error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // ───────────────────────────────────────────────────────
  // PROFILE
  // ───────────────────────────────────────────────────────
  static async getProfile(req, res) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.userId },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          phone: true,
          bio: true,
          profileImage: true,
          role: true,
          isVerified: true,
          createdAt: true,
          _count: { select: { bookings: true, createdItineraries: true } },
        },
      });

      if (!user) return res.status(404).json({ error: 'User not found.' });
      return res.status(200).json({ user });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async updateProfile(req, res) {
    try {
      const { firstName, lastName, phone, bio, profileImage } = req.body;
      const updates = {};
      if (firstName !== undefined) updates.firstName = firstName;
      if (lastName !== undefined) updates.lastName = lastName;
      if (phone !== undefined) updates.phone = phone;
      if (bio !== undefined) updates.bio = bio;
      if (profileImage !== undefined) updates.profileImage = profileImage;

      const user = await prisma.user.update({
        where: { id: req.userId },
        data: updates,
        select: {
          id: true, email: true, firstName: true, lastName: true,
          phone: true, bio: true, profileImage: true, role: true,
        },
      });

      return res.status(200).json({ message: 'Profile updated successfully.', user });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // ───────────────────────────────────────────────────────
  // PLANNER APPLICATIONS
  // ───────────────────────────────────────────────────────
  static async createPlannerApplication(req, res) {
    try {
      const userId = req.userId;
      const existing = await prisma.plannerApplication.findUnique({ where: { userId } });

      if (existing) {
        return res.status(409).json({ error: 'You have already submitted an application.' });
      }

      const application = await prisma.plannerApplication.create({
        data: {
          userId,
          bio: req.body.bio,
          yearsExperience: req.body.yearsExperience,
          specializations: req.body.specializations,
          languages: req.body.languages,
          regionsOfOperation: req.body.regionsOfOperation,
          motivationLetter: req.body.motivationLetter,
          phone: req.body.phone || null,
          portfolioUrl: req.body.portfolioUrl || null,
          websiteUrl: req.body.websiteUrl || null,
          linkedinUrl: req.body.linkedinUrl || null,
          companyName: req.body.companyName || null,
          status: 'PENDING',
        },
      });

      return res.status(201).json({ message: 'Application submitted successfully.', data: application });
    } catch (error) {
      logger.error('Create planner application error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async getMyPlannerApplication(req, res) {
    try {
      const userId = req.userId;
      const application = await prisma.plannerApplication.findUnique({ where: { userId } });
      if (!application) {
        return res.status(404).json({ error: 'No planner application was found for this user.' });
      }
      return res.status(200).json({ data: application });
    } catch (error) {
      logger.error('Get my planner application error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // Health check for the mailer config
  static async mailerHealth(_req, res) {
    return res.status(200).json({ mailer: mailerStatus() });
  }
}

export default UserController;
