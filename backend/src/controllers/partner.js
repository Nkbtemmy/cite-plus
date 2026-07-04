import prisma from '../database/prisma.js';
import logger from '../utils/logger.js';

const PARTNER_TYPES   = ['FUEL', 'ACCOMMODATION', 'RESTAURANT', 'TRANSPORT', 'OTHER'];
const PARTNER_STATUSES = ['PENDING', 'APPROVED', 'SUSPENDED'];

class PartnerController {
  // GET /api/v1/partners  — planners see only APPROVED partners.
  // GET /api/v1/admin/partners — admins see everything (optional ?status=).
  static async list(req, res) {
    try {
      const isAdmin = req.user?.role === 'ADMIN';
      const { page = 1, limit = 50, type, status } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);

      const where = {};
      if (isAdmin) {
        if (status && PARTNER_STATUSES.includes(status.toUpperCase())) {
          where.status = status.toUpperCase();
        }
      } else {
        where.status = 'APPROVED';
      }
      if (type && PARTNER_TYPES.includes(type.toUpperCase())) {
        where.type = type.toUpperCase();
      }

      const [partners, total] = await Promise.all([
        prisma.partner.findMany({
          where,
          skip,
          take: parseInt(limit),
          orderBy: { name: 'asc' },
        }),
        prisma.partner.count({ where }),
      ]);

      return res.status(200).json({ data: partners, total, page: parseInt(page) });
    } catch (error) {
      logger.error('List partners error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // POST /api/v1/admin/partners
  static async create(req, res) {
    try {
      const { name, type, description, logoUrl, websiteUrl, contactEmail, contactPhone, status } = req.body;

      if (!name?.trim()) return res.status(400).json({ error: 'name is required.' });
      if (!PARTNER_TYPES.includes(type)) {
        return res.status(400).json({ error: `type must be one of ${PARTNER_TYPES.join(', ')}` });
      }
      if (status && !PARTNER_STATUSES.includes(status)) {
        return res.status(400).json({ error: `status must be one of ${PARTNER_STATUSES.join(', ')}` });
      }

      try {
        const partner = await prisma.partner.create({
          data: {
            name: name.trim(),
            type,
            description: description?.trim() || null,
            logoUrl: logoUrl?.trim() || null,
            websiteUrl: websiteUrl?.trim() || null,
            contactEmail: contactEmail?.trim() || null,
            contactPhone: contactPhone?.trim() || null,
            status: status || 'PENDING',
          },
        });

        await prisma.legalAuditLog.create({
          data: {
            actorUserId: req.userId,
            action: 'PARTNER_CREATED',
            subjectType: 'Partner',
            subjectId: partner.id,
            payload: { name: partner.name, type: partner.type },
            ipAddress: req.ip,
            userAgent: req.get('user-agent') || null,
          },
        });

        return res.status(201).json({ data: partner });
      } catch (e) {
        if (e.code === 'P2002') {
          return res.status(409).json({ error: 'A partner with this name already exists.' });
        }
        throw e;
      }
    } catch (error) {
      logger.error('Create partner error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // PATCH /api/v1/admin/partners/:partnerId
  static async update(req, res) {
    try {
      const { partnerId } = req.params;

      const existing = await prisma.partner.findUnique({ where: { id: partnerId } });
      if (!existing) return res.status(404).json({ error: 'Partner not found.' });

      const patch = {};
      if (req.body.name !== undefined)         patch.name = req.body.name.trim();
      if (req.body.type !== undefined) {
        if (!PARTNER_TYPES.includes(req.body.type)) {
          return res.status(400).json({ error: `type must be one of ${PARTNER_TYPES.join(', ')}` });
        }
        patch.type = req.body.type;
      }
      if (req.body.status !== undefined) {
        if (!PARTNER_STATUSES.includes(req.body.status)) {
          return res.status(400).json({ error: `status must be one of ${PARTNER_STATUSES.join(', ')}` });
        }
        patch.status = req.body.status;
      }
      ['description', 'logoUrl', 'websiteUrl', 'contactEmail', 'contactPhone'].forEach((k) => {
        if (req.body[k] !== undefined) patch[k] = req.body[k]?.trim() || null;
      });

      const partner = await prisma.partner.update({ where: { id: partnerId }, data: patch });

      // Suspending a partner invalidates every CONFIRMED sponsorship using
      // it — reflag affected itineraries for re-review.
      if (patch.status === 'SUSPENDED' && existing.status !== 'SUSPENDED') {
        await prisma.$transaction(async (tx) => {
          const sponsorships = await tx.sponsorship.findMany({
            where: { partnerId, status: 'CONFIRMED' },
            select: { id: true, itineraryId: true },
          });
          for (const s of sponsorships) {
            await tx.sponsorship.update({
              where: { id: s.id },
              data: { status: 'WITHDRAWN', reviewedById: req.userId, reviewedAt: new Date() },
            });
            await tx.itinerary.update({
              where: { id: s.itineraryId },
              data: {
                reviewStatus: 'PENDING_REVIEW',
                ...(true && { status: 'DRAFT', publishedAt: null }),
              },
            });
          }
        });

        await prisma.legalAuditLog.create({
          data: {
            actorUserId: req.userId,
            action: 'PARTNER_SUSPENDED',
            subjectType: 'Partner',
            subjectId: partnerId,
            payload: { reflaggedSponsorships: true },
            ipAddress: req.ip,
            userAgent: req.get('user-agent') || null,
          },
        });
      }

      return res.status(200).json({ data: partner });
    } catch (error) {
      logger.error('Update partner error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // DELETE /api/v1/admin/partners/:partnerId — disallowed if linked to any sponsorship.
  static async remove(req, res) {
    try {
      const { partnerId } = req.params;
      const count = await prisma.sponsorship.count({ where: { partnerId } });
      if (count > 0) {
        return res.status(400).json({
          error: 'Cannot delete — partner is linked to one or more sponsorships. Suspend instead.',
        });
      }
      await prisma.partner.delete({ where: { id: partnerId } });
      return res.status(200).json({ message: 'Partner deleted.' });
    } catch (error) {
      if (error.code === 'P2025') return res.status(404).json({ error: 'Partner not found.' });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }
}

export default PartnerController;
