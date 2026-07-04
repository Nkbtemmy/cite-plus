import prisma from '../database/prisma.js';
import logger from '../utils/logger.js';

const ID_TYPES   = ['NATIONAL_ID', 'PASSPORT', 'DRIVERS_LICENSE'];
const KYC_REVIEW_DECISIONS = ['VERIFY', 'REJECT'];
const KYC_VERIFICATION_TTL_DAYS = 365;

function isFutureDate(v) {
  if (!v) return false;
  const d = new Date(v);
  return !Number.isNaN(d.getTime()) && d > new Date();
}

class PlannerApplicationController {

  // POST /api/v1/planner/apply — authenticated USER submits application
  static async apply(req, res) {
    try {
      const userId = req.userId;
      const user   = req.user;

      if (user.role === 'PLANNER') {
        return res.status(400).json({ error: 'You are already a planner.' });
      }
      if (user.role === 'ADMIN') {
        return res.status(400).json({ error: 'Admins cannot apply to be planners.' });
      }

      // Check for existing application
      const existing = await prisma.plannerApplication.findUnique({ where: { userId } });
      if (existing) {
        if (existing.status === 'PENDING') {
          return res.status(400).json({ error: 'You already have a pending application.' });
        }
        if (existing.status === 'APPROVED') {
          return res.status(400).json({ error: 'Your application was already approved.' });
        }
        // REJECTED → allow re-application, delete old one
        await prisma.plannerApplication.delete({ where: { userId } });
      }

      const {
        bio,
        yearsExperience,
        specializations,
        languages,
        regionsOfOperation,
        phone,
        portfolioUrl,
        websiteUrl,
        linkedinUrl,
        companyName,
        motivationLetter,
      } = req.body;

      // Validate required fields
      if (!bio?.trim())               return res.status(400).json({ error: 'Bio is required.' });
      if (!yearsExperience)           return res.status(400).json({ error: 'Years of experience is required.' });
      if (!motivationLetter?.trim())  return res.status(400).json({ error: 'Motivation letter is required.' });
      if (!specializations?.length)   return res.status(400).json({ error: 'At least one specialization is required.' });
      if (!languages?.length)         return res.status(400).json({ error: 'At least one language is required.' });
      if (!regionsOfOperation?.length) return res.status(400).json({ error: 'At least one region of operation is required.' });

      const toArray = (v) => Array.isArray(v) ? v : (v ? [v] : []);

      const application = await prisma.plannerApplication.create({
        data: {
          userId,
          bio: bio.trim(),
          yearsExperience: parseInt(yearsExperience),
          specializations: toArray(specializations),
          languages: toArray(languages),
          regionsOfOperation: toArray(regionsOfOperation),
          phone: phone || user.phone || null,
          portfolioUrl: portfolioUrl || null,
          websiteUrl: websiteUrl || null,
          linkedinUrl: linkedinUrl || null,
          companyName: companyName || null,
          motivationLetter: motivationLetter.trim(),
        },
        include: {
          user: { select: { firstName: true, lastName: true, email: true } },
        },
      });

      logger.info('Planner application submitted', { userId, applicationId: application.id });
      return res.status(201).json({
        message: 'Application submitted successfully. We will review it and get back to you.',
        data: application,
      });
    } catch (error) {
      logger.error('Apply as planner error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // GET /api/v1/planner/my-application — user checks their own status
  static async getMyApplication(req, res) {
    try {
      const application = await prisma.plannerApplication.findUnique({
        where: { userId: req.userId },
        include: {
          reviewedBy: { select: { firstName: true, lastName: true } },
        },
      });

      if (!application) {
        return res.status(404).json({ error: 'No application found.' });
      }

      return res.status(200).json({ data: application });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // GET /api/v1/admin/planner-applications — admin lists all
  static async getApplications(req, res) {
    try {
      const { page = 1, limit = 20, status } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);

      const where = {};
      if (status) where.status = status.toUpperCase();

      const [applications, total] = await Promise.all([
        prisma.plannerApplication.findMany({
          where,
          skip,
          take: parseInt(limit),
          orderBy: { createdAt: 'desc' },
          include: {
            user: { select: { id: true, firstName: true, lastName: true, email: true, phone: true, role: true } },
            reviewedBy: { select: { firstName: true, lastName: true } },
          },
        }),
        prisma.plannerApplication.count({ where }),
      ]);

      // Also send counts per status for badges
      const [pending, approved, rejected] = await Promise.all([
        prisma.plannerApplication.count({ where: { status: 'PENDING' } }),
        prisma.plannerApplication.count({ where: { status: 'APPROVED' } }),
        prisma.plannerApplication.count({ where: { status: 'REJECTED' } }),
      ]);

      return res.status(200).json({
        data: applications,
        total,
        page: parseInt(page),
        counts: { pending, approved, rejected },
      });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // PATCH /api/v1/admin/planner-applications/:id/approve
  static async approveApplication(req, res) {
    try {
      const { applicationId } = req.params;

      const application = await prisma.plannerApplication.findUnique({
        where: { id: applicationId },
        include: { user: true },
      });

      if (!application)                   return res.status(404).json({ error: 'Application not found.' });
      if (application.status !== 'PENDING') return res.status(400).json({ error: 'Only pending applications can be approved.' });

      // Approve + promote user role atomically
      await prisma.$transaction([
        prisma.plannerApplication.update({
          where: { id: applicationId },
          data: { status: 'APPROVED', reviewedById: req.userId, reviewedAt: new Date() },
        }),
        prisma.user.update({
          where: { id: application.userId },
          data: { role: 'PLANNER' },
        }),
      ]);

      logger.info('Planner application approved', { applicationId, userId: application.userId });
      return res.status(200).json({ message: `Application approved. ${application.user.firstName} ${application.user.lastName} is now a Planner.` });
    } catch (error) {
      logger.error('Approve application error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // PATCH /api/v1/admin/planner-applications/:id/reject
  static async rejectApplication(req, res) {
    try {
      const { applicationId } = req.params;
      const { reviewNotes } = req.body;

      const application = await prisma.plannerApplication.findUnique({ where: { id: applicationId } });

      if (!application)                   return res.status(404).json({ error: 'Application not found.' });
      if (application.status !== 'PENDING') return res.status(400).json({ error: 'Only pending applications can be rejected.' });

      await prisma.plannerApplication.update({
        where: { id: applicationId },
        data: {
          status: 'REJECTED',
          reviewNotes: reviewNotes?.trim() || null,
          reviewedById: req.userId,
          reviewedAt: new Date(),
        },
      });

      return res.status(200).json({ message: 'Application rejected.' });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // ── Phase 1 — KYC ────────────────────────────────────────────────

  // PUT /api/v1/planner/my-application/kyc
  // Planner uploads or updates their KYC documents. Submitting any new doc
  // moves kycStatus to PENDING (regardless of prior state) so admins re-review.
  static async submitKyc(req, res) {
    try {
      const {
        governmentIdType,
        governmentIdNumber,
        governmentIdUrl,
        selfieVerificationUrl,
        criminalRecordUrl,
        tourismLicenseNumber,
        tourismLicenseUrl,
        tourismLicenseExpiresAt,
        insurancePolicyUrl,
        insurancePolicyExpiresAt,
      } = req.body;

      const application = await prisma.plannerApplication.findUnique({
        where: { userId: req.userId },
      });
      if (!application) {
        return res.status(404).json({
          error: 'You must submit a planner application before uploading KYC docs.',
        });
      }

      if (governmentIdType && !ID_TYPES.includes(governmentIdType)) {
        return res.status(400).json({ error: `governmentIdType must be one of ${ID_TYPES.join(', ')}` });
      }
      if (tourismLicenseExpiresAt && !isFutureDate(tourismLicenseExpiresAt)) {
        return res.status(400).json({ error: 'tourismLicenseExpiresAt must be a future date.' });
      }
      if (insurancePolicyExpiresAt && !isFutureDate(insurancePolicyExpiresAt)) {
        return res.status(400).json({ error: 'insurancePolicyExpiresAt must be a future date.' });
      }

      const patch = {};
      const setIf = (key, value) => {
        if (value !== undefined) patch[key] = value === '' ? null : value;
      };
      setIf('governmentIdType', governmentIdType);
      setIf('governmentIdNumber', governmentIdNumber?.trim());
      setIf('governmentIdUrl', governmentIdUrl?.trim());
      setIf('selfieVerificationUrl', selfieVerificationUrl?.trim());
      setIf('criminalRecordUrl', criminalRecordUrl?.trim());
      setIf('tourismLicenseNumber', tourismLicenseNumber?.trim());
      setIf('tourismLicenseUrl', tourismLicenseUrl?.trim());
      setIf('tourismLicenseExpiresAt', tourismLicenseExpiresAt ? new Date(tourismLicenseExpiresAt) : undefined);
      setIf('insurancePolicyUrl', insurancePolicyUrl?.trim());
      setIf('insurancePolicyExpiresAt', insurancePolicyExpiresAt ? new Date(insurancePolicyExpiresAt) : undefined);

      // Any KYC submission forces a fresh review cycle.
      patch.kycStatus      = 'PENDING';
      patch.kycReviewNotes = null;
      patch.kycReviewedById = null;
      patch.kycReviewedAt  = null;
      patch.kycExpiresAt   = null;

      const updated = await prisma.plannerApplication.update({
        where: { userId: req.userId },
        data: patch,
      });

      await prisma.legalAuditLog.create({
        data: {
          actorUserId: req.userId,
          action: 'PLANNER_KYC_SUBMITTED',
          subjectType: 'PlannerApplication',
          subjectId: application.id,
          payload: { fields: Object.keys(patch).filter(k => !k.startsWith('kyc')) },
          ipAddress: req.ip,
          userAgent: req.get('user-agent') || null,
        },
      });

      return res.status(200).json({
        message: 'KYC documents submitted. An admin will review them shortly.',
        data: updated,
      });
    } catch (error) {
      logger.error('Submit KYC error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // GET /api/v1/admin/planner-applications/kyc-queue
  static async listKycQueue(req, res) {
    try {
      const { page = 1, limit = 20, status } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);

      const where = status
        ? { kycStatus: status.toUpperCase() }
        : { kycStatus: 'PENDING' };

      const [items, total, pending, verified, rejected, expired] = await Promise.all([
        prisma.plannerApplication.findMany({
          where,
          skip,
          take: parseInt(limit),
          orderBy: { updatedAt: 'asc' },
          include: {
            user: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
          },
        }),
        prisma.plannerApplication.count({ where }),
        prisma.plannerApplication.count({ where: { kycStatus: 'PENDING'  } }),
        prisma.plannerApplication.count({ where: { kycStatus: 'VERIFIED' } }),
        prisma.plannerApplication.count({ where: { kycStatus: 'REJECTED' } }),
        prisma.plannerApplication.count({ where: { kycStatus: 'EXPIRED'  } }),
      ]);

      return res.status(200).json({
        data: items,
        total,
        page: parseInt(page),
        counts: { pending, verified, rejected, expired },
      });
    } catch (error) {
      logger.error('List KYC queue error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // POST /api/v1/admin/planner-applications/:applicationId/kyc-review
  // Body: { decision: 'VERIFY' | 'REJECT', notes? }
  static async reviewKyc(req, res) {
    try {
      const { applicationId } = req.params;
      const { decision, notes } = req.body;

      if (!KYC_REVIEW_DECISIONS.includes(decision)) {
        return res.status(400).json({ error: "decision must be 'VERIFY' or 'REJECT'." });
      }
      if (decision === 'REJECT' && !notes?.trim()) {
        return res.status(400).json({ error: 'notes are required when rejecting KYC.' });
      }

      const application = await prisma.plannerApplication.findUnique({
        where: { id: applicationId },
        select: {
          id: true,
          kycStatus: true,
          governmentIdUrl: true,
          selfieVerificationUrl: true,
        },
      });
      if (!application) {
        return res.status(404).json({ error: 'Application not found.' });
      }
      if (decision === 'VERIFY') {
        if (!application.governmentIdUrl || !application.selfieVerificationUrl) {
          return res.status(400).json({
            error: 'Cannot verify — governmentIdUrl and selfieVerificationUrl are required.',
          });
        }
      }

      const now = new Date();
      const kycExpiresAt = decision === 'VERIFY'
        ? new Date(now.getTime() + KYC_VERIFICATION_TTL_DAYS * 24 * 3600 * 1000)
        : null;

      const updated = await prisma.$transaction(async (tx) => {
        const u = await tx.plannerApplication.update({
          where: { id: applicationId },
          data: {
            kycStatus: decision === 'VERIFY' ? 'VERIFIED' : 'REJECTED',
            kycReviewNotes: notes?.trim() || null,
            kycReviewedById: req.userId,
            kycReviewedAt: now,
            kycExpiresAt,
          },
        });

        await tx.legalAuditLog.create({
          data: {
            actorUserId: req.userId,
            action: decision === 'VERIFY' ? 'PLANNER_KYC_VERIFIED' : 'PLANNER_KYC_REJECTED',
            subjectType: 'PlannerApplication',
            subjectId: applicationId,
            payload: { previousStatus: application.kycStatus, kycExpiresAt, notes: notes?.trim() || null },
            ipAddress: req.ip,
            userAgent: req.get('user-agent') || null,
          },
        });

        return u;
      });

      return res.status(200).json({
        message: decision === 'VERIFY' ? 'KYC verified.' : 'KYC rejected.',
        data: updated,
      });
    } catch (error) {
      logger.error('Review KYC error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }
}

export default PlannerApplicationController;
