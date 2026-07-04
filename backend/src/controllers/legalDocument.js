import prisma from '../database/prisma.js';
import logger from '../utils/logger.js';

const LEGAL_KINDS = [
  'TERMS_OF_SERVICE',
  'PRIVACY_POLICY',
  'TRAVELER_WAIVER',
  'HEALTH_DECLARATION',
  'CANCELLATION_POLICY',
  'CODE_OF_CONDUCT',
  'OTHER',
];

class LegalDocumentController {
  // GET /api/v1/legal/documents — list every document with its current version.
  // Public-facing; used by the join flow to render checkboxes.
  static async listDocuments(_req, res) {
    try {
      const documents = await prisma.legalDocument.findMany({
        orderBy: { slug: 'asc' },
        include: {
          versions: {
            where: { isCurrent: true },
            take: 1,
          },
        },
      });

      const payload = documents.map((d) => ({
        id: d.id,
        slug: d.slug,
        title: d.title,
        description: d.description,
        kind: d.kind,
        isRequiredOnJoin: d.isRequiredOnJoin,
        currentVersion: d.versions[0] || null,
      }));

      return res.status(200).json({ data: payload });
    } catch (error) {
      logger.error('List legal documents error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // GET /api/v1/legal/documents/:slug — fetch one document with its current version.
  static async getDocumentBySlug(req, res) {
    try {
      const { slug } = req.params;
      const document = await prisma.legalDocument.findUnique({
        where: { slug },
        include: {
          versions: { where: { isCurrent: true }, take: 1 },
        },
      });

      if (!document) {
        return res.status(404).json({ error: 'Document not found.' });
      }

      return res.status(200).json({
        data: {
          ...document,
          currentVersion: document.versions[0] || null,
          versions: undefined,
        },
      });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // POST /api/v1/admin/legal/documents — admin creates a new document type.
  static async createDocument(req, res) {
    try {
      const { slug, title, description, kind, isRequiredOnJoin } = req.body;

      if (!slug?.trim() || !title?.trim()) {
        return res.status(400).json({ error: 'slug and title are required.' });
      }
      if (kind && !LEGAL_KINDS.includes(kind)) {
        return res.status(400).json({ error: `kind must be one of ${LEGAL_KINDS.join(', ')}` });
      }

      const existing = await prisma.legalDocument.findUnique({ where: { slug: slug.trim() } });
      if (existing) {
        return res.status(409).json({ error: 'A document with this slug already exists.' });
      }

      const document = await prisma.legalDocument.create({
        data: {
          slug: slug.trim(),
          title: title.trim(),
          description: description?.trim() || null,
          kind: kind || 'OTHER',
          isRequiredOnJoin: isRequiredOnJoin !== false,
        },
      });

      await prisma.legalAuditLog.create({
        data: {
          actorUserId: req.userId,
          action: 'LEGAL_DOCUMENT_CREATED',
          subjectType: 'LegalDocument',
          subjectId: document.id,
          payload: { slug: document.slug, kind: document.kind },
          ipAddress: req.ip,
          userAgent: req.get('user-agent') || null,
        },
      });

      return res.status(201).json({ data: document });
    } catch (error) {
      logger.error('Create legal document error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // POST /api/v1/admin/legal/documents/:documentId/versions — publish a new version.
  // Atomically: unset isCurrent on all prior versions, set isCurrent on the new one.
  static async publishVersion(req, res) {
    try {
      const { documentId } = req.params;
      const { version, body, changeSummary } = req.body;

      if (!version?.trim() || !body?.trim()) {
        return res.status(400).json({ error: 'version and body are required.' });
      }

      const document = await prisma.legalDocument.findUnique({ where: { id: documentId } });
      if (!document) {
        return res.status(404).json({ error: 'Document not found.' });
      }

      const duplicate = await prisma.legalDocumentVersion.findUnique({
        where: { documentId_version: { documentId, version: version.trim() } },
      });
      if (duplicate) {
        return res.status(409).json({ error: 'A version with this label already exists for this document.' });
      }

      const now = new Date();
      const newVersion = await prisma.$transaction(async (tx) => {
        await tx.legalDocumentVersion.updateMany({
          where: { documentId, isCurrent: true },
          data: { isCurrent: false },
        });
        const created = await tx.legalDocumentVersion.create({
          data: {
            documentId,
            version: version.trim(),
            body: body.trim(),
            changeSummary: changeSummary?.trim() || null,
            isCurrent: true,
            publishedAt: now,
            publishedById: req.userId,
          },
        });
        await tx.legalAuditLog.create({
          data: {
            actorUserId: req.userId,
            action: 'LEGAL_DOCUMENT_VERSION_PUBLISHED',
            subjectType: 'LegalDocumentVersion',
            subjectId: created.id,
            payload: { documentId, slug: document.slug, version: created.version },
            ipAddress: req.ip,
            userAgent: req.get('user-agent') || null,
          },
        });
        return created;
      });

      return res.status(201).json({ data: newVersion });
    } catch (error) {
      logger.error('Publish legal version error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // GET /api/v1/admin/legal/documents/:documentId/versions
  static async listVersions(req, res) {
    try {
      const { documentId } = req.params;
      const versions = await prisma.legalDocumentVersion.findMany({
        where: { documentId },
        orderBy: { createdAt: 'desc' },
        include: {
          publishedBy: { select: { id: true, firstName: true, lastName: true } },
        },
      });
      return res.status(200).json({ data: versions });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }
}

export default LegalDocumentController;
