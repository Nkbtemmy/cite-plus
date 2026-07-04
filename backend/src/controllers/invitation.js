import prisma from '../database/prisma.js';
import logger from '../utils/logger.js';

class InvitationController {
  // POST /api/v1/itineraries/:itineraryId/invitations
  // Body: { userIds: [string] } OR { emails: [string] }
  // PRIVATE-only. Resolves emails to existing users; unknown emails are
  // returned in `unresolved` so the planner can prompt those people to sign up.
  static async send(req, res) {
    try {
      const itinerary = req.itinerary; // isOwnerOfItinerary
      if (itinerary.visibility !== 'PRIVATE') {
        return res.status(400).json({
          error: 'This itinerary is PUBLIC. Set visibility to PRIVATE before sending invites.',
        });
      }

      const { userIds = [], emails = [] } = req.body;
      if (!Array.isArray(userIds) || !Array.isArray(emails) || (userIds.length === 0 && emails.length === 0)) {
        return res.status(400).json({ error: 'Provide a non-empty userIds or emails array.' });
      }

      // Resolve emails to existing user IDs.
      const resolved = emails.length
        ? await prisma.user.findMany({
            where: { email: { in: emails.map((e) => e.toLowerCase().trim()) } },
            select: { id: true, email: true },
          })
        : [];
      const resolvedSet = new Set(resolved.map((u) => u.id));
      userIds.forEach((id) => resolvedSet.add(id));

      const targetIds = [...resolvedSet].filter((id) => id !== req.userId);
      const unresolvedEmails = emails.filter(
        (e) => !resolved.find((u) => u.email.toLowerCase() === e.toLowerCase().trim()),
      );

      if (!targetIds.length) {
        return res.status(400).json({
          error: 'No invitees could be resolved.',
          unresolvedEmails,
        });
      }

      // upsert each invitation. Existing REVOKED/DECLINED rows reset to PENDING.
      const created = [];
      for (const invitedUserId of targetIds) {
        const inv = await prisma.itineraryInvitation.upsert({
          where: { itineraryId_invitedUserId: { itineraryId: itinerary.id, invitedUserId } },
          create: {
            itineraryId: itinerary.id,
            invitedUserId,
            invitedById: req.userId,
            status: 'PENDING',
            sentAt: new Date(),
          },
          update: {
            status: 'PENDING',
            invitedById: req.userId,
            sentAt: new Date(),
            respondedAt: null,
          },
        });
        created.push(inv);
      }

      return res.status(201).json({
        data: created,
        unresolvedEmails,
      });
    } catch (error) {
      logger.error('Send invitations error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // GET /api/v1/itineraries/:itineraryId/invitations — planner-only view of who was invited.
  static async listForItinerary(req, res) {
    try {
      const itineraryId = req.itinerary.id;
      const invitations = await prisma.itineraryInvitation.findMany({
        where: { itineraryId },
        include: {
          invitedUser: { select: { id: true, firstName: true, lastName: true, email: true } },
        },
        orderBy: { sentAt: 'desc' },
      });
      return res.status(200).json({ data: invitations });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // GET /api/v1/me/invitations — the requesting user's PENDING invitations.
  static async listMine(req, res) {
    try {
      const invitations = await prisma.itineraryInvitation.findMany({
        where: { invitedUserId: req.userId, status: { in: ['PENDING', 'ACCEPTED'] } },
        include: {
          itinerary: {
            select: {
              id: true, title: true, location: true, imageUrl: true,
              startDate: true, endDate: true, duration: true,
              planner: { select: { id: true, firstName: true, lastName: true } },
            },
          },
          invitedBy: { select: { id: true, firstName: true, lastName: true } },
        },
        orderBy: { sentAt: 'desc' },
      });
      return res.status(200).json({ data: invitations });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // POST /api/v1/invitations/:invitationId/respond — body: { accept | decline }
  static async respond(req, res) {
    try {
      const { invitationId } = req.params;
      const { accept, decline } = req.body;
      if (Boolean(accept) === Boolean(decline)) {
        return res.status(400).json({ error: "Provide exactly one of 'accept' or 'decline'." });
      }

      const invitation = await prisma.itineraryInvitation.findUnique({
        where: { id: invitationId },
      });
      if (!invitation) return res.status(404).json({ error: 'Invitation not found.' });
      if (invitation.invitedUserId !== req.userId) {
        return res.status(403).json({ error: 'This invitation is not for you.' });
      }
      if (invitation.status === 'REVOKED') {
        return res.status(400).json({ error: 'Invitation has been revoked by the planner.' });
      }

      const updated = await prisma.itineraryInvitation.update({
        where: { id: invitationId },
        data: { status: accept ? 'ACCEPTED' : 'DECLINED', respondedAt: new Date() },
      });
      return res.status(200).json({ data: updated });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // DELETE /api/v1/invitations/:invitationId — planner revokes an invite.
  static async revoke(req, res) {
    try {
      const { invitationId } = req.params;
      const invitation = await prisma.itineraryInvitation.findUnique({
        where: { id: invitationId },
        include: { itinerary: { select: { plannerId: true } } },
      });
      if (!invitation) return res.status(404).json({ error: 'Invitation not found.' });
      if (invitation.itinerary.plannerId !== req.userId && req.user?.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Not your invitation to revoke.' });
      }

      const updated = await prisma.itineraryInvitation.update({
        where: { id: invitationId },
        data: { status: 'REVOKED' },
      });
      return res.status(200).json({ data: updated });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }
}

export default InvitationController;
