import crypto from 'crypto';
import prisma from '../database/prisma.js';
import logger from '../utils/logger.js';
import { sendPhoneOtpSms, smsStatus } from '../utility/sms.js';

const OTP_TTL_MINUTES   = 10;
const OTP_MAX_ATTEMPTS  = 5;

// Hash the 6-digit OTP before storing — never store the raw code.
function hashCode(code) {
  return crypto.createHash('sha256').update(code).digest('hex');
}

function generate6DigitCode() {
  // 6-digit zero-padded (000000-999999)
  return String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
}

class UserSafetyController {
  // PUT /api/v1/user/safety/emergency-contact
  static async updateEmergencyContact(req, res) {
    try {
      const { emergencyContactName, emergencyContactPhone, emergencyContactRelation } = req.body;

      if (!emergencyContactName?.trim() || !emergencyContactPhone?.trim()) {
        return res.status(400).json({ error: 'emergencyContactName and emergencyContactPhone are required.' });
      }

      const updated = await prisma.user.update({
        where: { id: req.userId },
        data: {
          emergencyContactName: emergencyContactName.trim(),
          emergencyContactPhone: emergencyContactPhone.trim(),
          emergencyContactRelation: emergencyContactRelation?.trim() || null,
        },
        select: {
          id: true,
          emergencyContactName: true,
          emergencyContactPhone: true,
          emergencyContactRelation: true,
        },
      });

      return res.status(200).json({ data: updated });
    } catch (error) {
      logger.error('Update emergency contact error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // PUT /api/v1/user/safety/date-of-birth
  static async updateDateOfBirth(req, res) {
    try {
      const { dateOfBirth } = req.body;
      if (!dateOfBirth) {
        return res.status(400).json({ error: 'dateOfBirth is required (ISO yyyy-mm-dd).' });
      }
      const parsed = new Date(dateOfBirth);
      if (Number.isNaN(parsed.getTime())) {
        return res.status(400).json({ error: 'dateOfBirth could not be parsed as a date.' });
      }
      const now = new Date();
      if (parsed > now) {
        return res.status(400).json({ error: 'dateOfBirth cannot be in the future.' });
      }
      const ageYears = (now - parsed) / (365.25 * 24 * 3600 * 1000);
      if (ageYears > 120) {
        return res.status(400).json({ error: 'dateOfBirth looks implausible.' });
      }

      const updated = await prisma.user.update({
        where: { id: req.userId },
        data: { dateOfBirth: parsed },
        select: { id: true, dateOfBirth: true },
      });

      return res.status(200).json({ data: updated });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // POST /api/v1/user/safety/phone/request-otp
  // Body: { phone }
  static async requestPhoneOtp(req, res) {
    try {
      const { phone } = req.body;
      if (!phone?.trim()) {
        return res.status(400).json({ error: 'phone is required.' });
      }

      const code = generate6DigitCode();
      const expiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000);

      await prisma.user.update({
        where: { id: req.userId },
        data: {
          phone: phone.trim(),
          isPhoneVerified: false,
          phoneVerificationCodeHash: hashCode(code),
          phoneVerificationExpiresAt: expiresAt,
          phoneVerificationAttempts: 0,
        },
      });

      const smsResult = await sendPhoneOtpSms(phone.trim(), code);
      logger.info('Phone OTP issued', {
        userId: req.userId,
        expiresAt,
        smsDelivered: smsResult.delivered,
        smsDev: smsResult.dev,
      });

      const payload = { message: 'OTP sent. It expires in 10 minutes.' };
      // In dev (no SMS gateway configured), surface the code so the flow can
      // be exercised end-to-end without a working SMS provider.
      const { ready } = smsStatus();
      if (!ready && process.env.NODE_ENV !== 'production') {
        payload.devCode = code;
      }
      return res.status(200).json(payload);
    } catch (error) {
      logger.error('Request phone OTP error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // POST /api/v1/user/safety/phone/verify
  // Body: { code }
  static async verifyPhoneOtp(req, res) {
    try {
      const { code } = req.body;
      if (!code?.trim()) {
        return res.status(400).json({ error: 'code is required.' });
      }

      const user = await prisma.user.findUnique({
        where: { id: req.userId },
        select: {
          phoneVerificationCodeHash: true,
          phoneVerificationExpiresAt: true,
          phoneVerificationAttempts: true,
        },
      });

      if (!user?.phoneVerificationCodeHash || !user?.phoneVerificationExpiresAt) {
        return res.status(400).json({ error: 'No OTP requested. Request a new code first.' });
      }
      if (user.phoneVerificationExpiresAt < new Date()) {
        return res.status(400).json({ error: 'OTP has expired. Request a new code.' });
      }
      if (user.phoneVerificationAttempts >= OTP_MAX_ATTEMPTS) {
        return res.status(429).json({ error: 'Too many attempts. Request a new code.' });
      }

      const matches = hashCode(code.trim()) === user.phoneVerificationCodeHash;
      if (!matches) {
        await prisma.user.update({
          where: { id: req.userId },
          data: { phoneVerificationAttempts: { increment: 1 } },
        });
        return res.status(400).json({ error: 'Incorrect code.' });
      }

      await prisma.user.update({
        where: { id: req.userId },
        data: {
          isPhoneVerified: true,
          phoneVerificationCodeHash: null,
          phoneVerificationExpiresAt: null,
          phoneVerificationAttempts: 0,
        },
      });

      return res.status(200).json({ message: 'Phone verified.' });
    } catch (error) {
      logger.error('Verify phone OTP error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // GET /api/v1/user/safety/profile-readiness
  // Returns which safety prerequisites are still missing for the user — used
  // by the landing page to gate the "join trip" CTA.
  static async profileReadiness(req, res) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.userId },
        select: {
          isVerified: true,
          isPhoneVerified: true,
          emergencyContactName: true,
          emergencyContactPhone: true,
          dateOfBirth: true,
        },
      });

      if (!user) return res.status(404).json({ error: 'User not found.' });

      const missing = [];
      if (!user.isVerified)             missing.push('emailVerification');
      if (!user.isPhoneVerified)        missing.push('phoneVerification');
      if (!user.emergencyContactName || !user.emergencyContactPhone) missing.push('emergencyContact');
      if (!user.dateOfBirth)            missing.push('dateOfBirth');

      return res.status(200).json({
        data: {
          ready: missing.length === 0,
          missing,
        },
      });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }
}

export default UserSafetyController;
