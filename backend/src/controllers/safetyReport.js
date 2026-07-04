import prisma from '../database/prisma.js';
import logger from '../utils/logger.js';

const CATEGORIES = ['HARASSMENT', 'UNSAFE_DRIVING', 'NO_SHOW', 'LOST', 'MEDICAL', 'THEFT', 'OTHER'];
const SEVERITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const STATUSES   = ['OPEN', 'UNDER_REVIEW', 'RESOLVED', 'DISMISSED'];

class SafetyReportController {
  // POST /api/v1/safety/reports — any authenticated user files a report.
  static async fileReport(req, res) {
    try {
      const {
        itineraryId,
        bookingId,
        targetUserId,
        category,
        severity,
        description,
        evidenceUrls,
        reporterLocation,
      } = req.body;

      if (!category || !CATEGORIES.includes(category)) {
        return res.status(400).json({ error: `category must be one of ${CATEGORIES.join(', ')}` });
      }
      if (severity && !SEVERITIES.includes(severity)) {
        return res.status(400).json({ error: `severity must be one of ${SEVERITIES.join(', ')}` });
      }
      if (!description?.trim()) {
        return res.status(400).json({ error: 'description is required.' });
      }

      // Optional FK validity checks — drop unknown references silently
      // rather than 404, because we want the user's report saved regardless.
      let validItineraryId = null;
      let validBookingId   = null;
      let validTargetId    = null;
      if (itineraryId) {
        const it = await prisma.itinerary.findUnique({ where: { id: itineraryId }, select: { id: true } });
        validItineraryId = it?.id || null;
      }
      if (bookingId) {
        const b = await prisma.booking.findUnique({ where: { id: bookingId }, select: { id: true } });
        validBookingId = b?.id || null;
      }
      if (targetUserId) {
        const u = await prisma.user.findUnique({ where: { id: targetUserId }, select: { id: true } });
        validTargetId = u?.id || null;
      }

      const report = await prisma.safetyReport.create({
        data: {
          reportedById: req.userId,
          itineraryId: validItineraryId,
          bookingId: validBookingId,
          targetUserId: validTargetId,
          category,
          severity: severity || 'MEDIUM',
          description: description.trim(),
          evidenceUrls: Array.isArray(evidenceUrls) ? evidenceUrls : [],
          reporterPhoneAtReport: req.user?.phone || null,
          reporterLocation: reporterLocation?.trim() || null,
        },
      });

      await prisma.legalAuditLog.create({
        data: {
          actorUserId: req.userId,
          action: 'SAFETY_REPORT_FILED',
          subjectType: 'SafetyReport',
          subjectId: report.id,
          payload: { category, severity: report.severity, itineraryId: validItineraryId },
          ipAddress: req.ip,
          userAgent: req.get('user-agent') || null,
        },
      });

      if (report.severity === 'CRITICAL') {
        // Push-notification + SMS hooks are integrated in Phase 5; for now,
        // log loud enough that an oncall dashboard tail catches it.
        logger.warn('CRITICAL safety report filed', {
          reportId: report.id,
          itineraryId: validItineraryId,
          reportedById: req.userId,
        });
      }

      return res.status(201).json({
        message: 'Report received. Our team will review it shortly.',
        data: { id: report.id, status: report.status, severity: report.severity },
      });
    } catch (error) {
      logger.error('File safety report error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // GET /api/v1/safety/my-reports — reports filed by the requesting user.
  static async listMyReports(req, res) {
    try {
      const reports = await prisma.safetyReport.findMany({
        where: { reportedById: req.userId },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          category: true,
          severity: true,
          status: true,
          createdAt: true,
          resolvedAt: true,
          itineraryId: true,
        },
      });
      return res.status(200).json({ data: reports });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // GET /api/v1/admin/safety/reports — admin queue with filters.
  static async listReports(req, res) {
    try {
      const { page = 1, limit = 20, status, severity, category } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);

      const where = {};
      if (status   && STATUSES.includes(status.toUpperCase()))     where.status   = status.toUpperCase();
      if (severity && SEVERITIES.includes(severity.toUpperCase())) where.severity = severity.toUpperCase();
      if (category && CATEGORIES.includes(category.toUpperCase())) where.category = category.toUpperCase();

      const [reports, total, openCount, criticalOpenCount] = await Promise.all([
        prisma.safetyReport.findMany({
          where,
          skip,
          take: parseInt(limit),
          // CRITICAL first, then HIGH, then MEDIUM, then LOW — within each, newest first.
          orderBy: [{ severity: 'desc' }, { createdAt: 'desc' }],
          include: {
            reportedBy: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
            targetUser: { select: { id: true, firstName: true, lastName: true, email: true } },
          },
        }),
        prisma.safetyReport.count({ where }),
        prisma.safetyReport.count({ where: { status: 'OPEN' } }),
        prisma.safetyReport.count({ where: { status: 'OPEN', severity: 'CRITICAL' } }),
      ]);

      return res.status(200).json({
        data: reports,
        total,
        page: parseInt(page),
        counts: { open: openCount, criticalOpen: criticalOpenCount },
      });
    } catch (error) {
      logger.error('List safety reports error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // PATCH /api/v1/admin/safety/reports/:reportId — admin updates status / notes.
  static async updateReport(req, res) {
    try {
      const { reportId } = req.params;
      const { status, severity, adminNotes } = req.body;

      const existing = await prisma.safetyReport.findUnique({ where: { id: reportId } });
      if (!existing) {
        return res.status(404).json({ error: 'Report not found.' });
      }

      const patch = {};
      if (status) {
        if (!STATUSES.includes(status)) {
          return res.status(400).json({ error: `status must be one of ${STATUSES.join(', ')}` });
        }
        patch.status = status;
        if (status === 'RESOLVED' || status === 'DISMISSED') {
          patch.resolvedById = req.userId;
          patch.resolvedAt   = new Date();
        }
      }
      if (severity) {
        if (!SEVERITIES.includes(severity)) {
          return res.status(400).json({ error: `severity must be one of ${SEVERITIES.join(', ')}` });
        }
        patch.severity = severity;
      }
      if (adminNotes !== undefined) {
        patch.adminNotes = adminNotes?.trim() || null;
      }

      const updated = await prisma.safetyReport.update({ where: { id: reportId }, data: patch });

      await prisma.legalAuditLog.create({
        data: {
          actorUserId: req.userId,
          action: status ? `SAFETY_REPORT_${status}` : 'SAFETY_REPORT_UPDATED',
          subjectType: 'SafetyReport',
          subjectId: reportId,
          payload: { changes: patch, previousStatus: existing.status },
          ipAddress: req.ip,
          userAgent: req.get('user-agent') || null,
        },
      });

      return res.status(200).json({ data: updated });
    } catch (error) {
      logger.error('Update safety report error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }
}

export default SafetyReportController;
