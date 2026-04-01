import bcrypt from 'bcryptjs';
import { signToken, decodeToken } from '../utility/jwt.js';
import prisma from '../database/prisma.js';
import logger from '../utils/logger.js';

class UserController {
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
      const user = await prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          firstName,
          lastName,
          phone: phone || null,
          role: 'USER',
          isVerified: true, // Auto-verify for now; set to false when email is configured
        },
      });

      const token = signToken({ id: user.id, email: user.email, role: user.role });

      return res.status(201).json({
        status: 201,
        message: 'Account created successfully.',
        token,
        user: {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
        },
      });
    } catch (error) {
      logger.error('Signup error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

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

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }

      const token = signToken({ id: user.id, email: user.email, role: user.role });

      const { password: _, ...safeUser } = user;
      return res.status(200).json({
        status: 200,
        message: 'Login successful.',
        token,
        user: safeUser,
      });
    } catch (error) {
      logger.error('Login error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async logout(_req, res) {
    return res.status(200).json({ message: 'Logged out successfully.' });
  }

  static async emailVerification(req, res) {
    try {
      const { id } = req.decoded;
      const user = await prisma.user.findUnique({ where: { id } });

      if (!user) {
        return res.status(404).json({ error: 'User not found.' });
      }

      await prisma.user.update({ where: { id }, data: { isVerified: true } });
      return res.status(200).json({ message: 'Email verified successfully!' });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async forgotPassword(req, res) {
    try {
      const { email } = req.body;
      const user = await prisma.user.findUnique({ where: { email } });

      if (!user) {
        // Don't reveal whether user exists
        return res.status(200).json({ message: 'If that email exists, reset instructions have been sent.' });
      }

      const token = signToken({ id: user.id, email: user.email }, '2h');
      return res.status(200).json({
        message: 'Password reset instructions sent to your email.',
        token, // Remove in production; send via email
      });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async resetPassword(req, res) {
    try {
      const { password, confirmPassword } = req.body;
      const { id } = req.decoded;

      if (password !== confirmPassword) {
        return res.status(422).json({ error: "Passwords don't match." });
      }

      const hashedPassword = await bcrypt.hash(password, 12);
      await prisma.user.update({ where: { id }, data: { password: hashedPassword } });

      return res.status(200).json({ message: 'Password reset successfully.' });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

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

      if (!user) {
        return res.status(404).json({ error: 'User not found.' });
      }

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
      const application = await prisma.plannerApplication.findUnique({
        where: { userId },
      });

      if (!application) {
        return res.status(404).json({ error: 'No planner application was found for this user.' });
      }

      return res.status(200).json({ data: application });
    } catch (error) {
      logger.error('Get my planner application error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }
}

export default UserController;
