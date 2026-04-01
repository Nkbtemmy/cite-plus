import prisma from '../database/prisma.js';
import logger from '../utils/logger.js';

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
}

export default PlannerApplicationController;
