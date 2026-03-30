import bcrypt from 'bcryptjs';
import { signToken, decodeToken } from '../utility/jwt.js';
import { collections } from '../database/index.js';
import logger from '../utils/logger.js';
import dotenv from 'dotenv';

dotenv.config();

class UserController {
  /**
   * @swagger
   * /api/v1/user/signup:
   *   post:
   *     tags: [Users]
   *     summary: Register a new user
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/SignupRequest'
   *     responses:
   *       201:
   *         description: User created successfully
   *       400:
   *         description: Validation error
   *       409:
   *         description: Email already in use
   */
  static async signup(req, res) {
    try {
      const { first_name, last_name, user_name, email, password, telephone, country, city, birthdate, marital_status, gender } = req.body;

      const usersRef = collections.users();
      const existing = await usersRef.where('email', '==', email).limit(1).get();
      if (!existing.empty) {
        return res.status(409).json({ error: 'Email is already in use.' });
      }

      const hashedPassword = await bcrypt.hash(password, 12);
      const newUserRef = usersRef.doc();

      await newUserRef.set({
        first_name,
        last_name,
        user_name,
        email,
        password: hashedPassword,
        telephone: telephone || '',
        country: country || '',
        city: city || '',
        birthdate: birthdate || '',
        marital_status: marital_status || '',
        gender: gender || '',
        role: 'normal',
        isConfirmed: false,
        isLoggedIn: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      const emailToken = signToken({ id: newUserRef.id, email }, '72h');

      return res.status(201).json({
        status: 201,
        message: 'Account created successfully. Please verify your email.',
        emailVerificationToken: emailToken,
        user: { id: newUserRef.id, first_name, last_name, email, user_name }
      });
    } catch (error) {
      logger.error('Signup error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  /**
   * @swagger
   * /api/v1/user/login:
   *   post:
   *     tags: [Users]
   *     summary: Login user
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/LoginRequest'
   *     responses:
   *       200:
   *         description: Login successful
   *       401:
   *         description: Invalid credentials
   */
  static async login(req, res) {
    try {
      const { email, password } = req.body;
      const user = req.foundUser;

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }

      // Enforce email verification before login
      if (!user.isConfirmed) {
        return res.status(403).json({
          error: 'Email not verified. Please check your email and verify your account before logging in.'
        });
      }

      const usersRef = collections.users();
      await usersRef.doc(user.id).update({ isLoggedIn: true, lastLogin: new Date().toISOString() });

      const token = signToken({ id: user.id, email: user.email, role: user.role });

      const { password: _, ...safeUser } = user;
      return res.status(200).json({
        status: 200,
        message: 'Login successful.',
        token,
        user: safeUser
      });
    } catch (error) {
      logger.error('Login error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  /**
   * @swagger
   * /api/v1/user/logout:
   *   post:
   *     tags: [Users]
   *     summary: Logout user
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Logged out successfully
   */
  static async logout(req, res) {
    try {
      const usersRef = collections.users();
      await usersRef.doc(req.userId).update({ isLoggedIn: false });
      return res.status(200).json({ message: 'Logged out successfully.' });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  /**
   * @swagger
   * /api/v1/user/email-verification/{token}:
   *   put:
   *     tags: [Users]
   *     summary: Verify email address
   *     parameters:
   *       - in: path
   *         name: token
   *         required: true
   *         schema:
   *           type: string
   *     responses:
   *       200:
   *         description: Email verified successfully
   */
  static async emailVerification(req, res) {
    try {
      const { id } = req.decoded;
      const usersRef = collections.users();
      const doc = await usersRef.doc(id).get();

      if (!doc.exists) {
        return res.status(404).json({ error: 'User not found.' });
      }

      await usersRef.doc(id).update({ isConfirmed: true, updatedAt: new Date().toISOString() });
      return res.status(200).json({ message: 'Email verified successfully!' });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  /**
   * @swagger
   * /api/v1/user/forgot-password:
   *   post:
   *     tags: [Users]
   *     summary: Request password reset
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               email:
   *                 type: string
   *     responses:
   *       200:
   *         description: Reset email sent
   */
  static async forgotPassword(req, res) {
    try {
      const user = req.foundUser;
      const token = signToken({ id: user.id, email: user.email }, '2h');

      // In production, send email via nodemailer
      return res.status(200).json({
        message: 'Password reset instructions sent to your email.',
        token // Remove in production
      });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  /**
   * @swagger
   * /api/v1/user/reset-password/{token}:
   *   put:
   *     tags: [Users]
   *     summary: Reset password using token
   *     parameters:
   *       - in: path
   *         name: token
   *         required: true
   *         schema:
   *           type: string
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               password:
   *                 type: string
   *               confirmPassword:
   *                 type: string
   *     responses:
   *       200:
   *         description: Password reset successfully
   */
  static async resetPassword(req, res) {
    try {
      const { password, confirmPassword } = req.body;
      const { email } = req.decoded;

      if (password !== confirmPassword) {
        return res.status(422).json({ error: "Passwords don't match." });
      }

      const usersRef = collections.users();
      const snapshot = await usersRef.where('email', '==', email).limit(1).get();
      if (snapshot.empty) {
        return res.status(404).json({ error: 'User not found.' });
      }

      let userId;
      snapshot.forEach(doc => { userId = doc.id; });

      const hashedPassword = await bcrypt.hash(password, 12);
      await usersRef.doc(userId).update({ password: hashedPassword, updatedAt: new Date().toISOString() });

      return res.status(200).json({ message: 'Password reset successfully.' });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  /**
   * @swagger
   * /api/v1/user/profile:
   *   get:
   *     tags: [Users]
   *     summary: Get current user profile
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: User profile retrieved
   */
  static async getProfile(req, res) {
    try {
      const { password, ...safeUser } = req.user;
      return res.status(200).json({ user: safeUser });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  /**
   * @swagger
   * /api/v1/user/profile:
   *   patch:
   *     tags: [Users]
   *     summary: Update user profile
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Profile updated successfully
   */
  static async updateProfile(req, res) {
    try {
      const { first_name, last_name, telephone, country, city, birthdate, marital_status, gender } = req.body;
      const updates = {};
      if (first_name) updates.first_name = first_name;
      if (last_name) updates.last_name = last_name;
      if (telephone) updates.telephone = telephone;
      if (country) updates.country = country;
      if (city) updates.city = city;
      if (birthdate) updates.birthdate = birthdate;
      if (marital_status) updates.marital_status = marital_status;
      if (gender) updates.gender = gender;
      updates.updatedAt = new Date().toISOString();

      const usersRef = collections.users();
      await usersRef.doc(req.userId).update(updates);

      return res.status(200).json({ message: 'Profile updated successfully.' });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }
}

export default UserController;
