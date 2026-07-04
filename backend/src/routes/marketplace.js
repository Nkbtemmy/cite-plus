import express from 'express';
import AuthMiddleware from '../middlewares/checker.js';
import PartnerController       from '../controllers/partner.js';
import SponsorshipController   from '../controllers/sponsorship.js';
import PerkController          from '../controllers/perk.js';
import InvitationController    from '../controllers/invitation.js';
import TripCheckInController   from '../controllers/tripCheckIn.js';

const router = express.Router();

// ─────────────────────────── Partners ──────────────────────────────
// Planner-facing list (APPROVED only) and admin CRUD.
router.get('/partners',
  AuthMiddleware.authenticate,
  PartnerController.list,
);
router.get('/admin/partners',
  AuthMiddleware.authenticate, AuthMiddleware.isAdmin,
  PartnerController.list,
);
router.post('/admin/partners',
  AuthMiddleware.authenticate, AuthMiddleware.isAdmin,
  PartnerController.create,
);
router.patch('/admin/partners/:partnerId',
  AuthMiddleware.authenticate, AuthMiddleware.isAdmin,
  PartnerController.update,
);
router.delete('/admin/partners/:partnerId',
  AuthMiddleware.authenticate, AuthMiddleware.isAdmin,
  PartnerController.remove,
);

// ─────────────────────── Sponsorships ──────────────────────────────
router.get('/itineraries/:itineraryId/sponsorships',
  SponsorshipController.list,
);
router.post('/itineraries/:itineraryId/sponsorships',
  AuthMiddleware.authenticate, AuthMiddleware.isPlanner, AuthMiddleware.isOwnerOfItinerary,
  SponsorshipController.attach,
);
router.delete('/sponsorships/:sponsorshipId',
  AuthMiddleware.authenticate,
  SponsorshipController.remove,
);
router.post('/admin/sponsorships/:sponsorshipId/review',
  AuthMiddleware.authenticate, AuthMiddleware.isAdmin,
  SponsorshipController.review,
);

// ────────────────────────────── Perks ──────────────────────────────
router.get('/itineraries/:itineraryId/perks',
  PerkController.list,
);
router.post('/itineraries/:itineraryId/perks',
  AuthMiddleware.authenticate, AuthMiddleware.isPlanner, AuthMiddleware.isOwnerOfItinerary,
  PerkController.create,
);
router.delete('/itineraries/:itineraryId/perks/:perkId',
  AuthMiddleware.authenticate, AuthMiddleware.isPlanner, AuthMiddleware.isOwnerOfItinerary,
  PerkController.remove,
);

// ─────────────────────── Invitations (Phase 4) ──────────────────────
router.post('/itineraries/:itineraryId/invitations',
  AuthMiddleware.authenticate, AuthMiddleware.isPlanner, AuthMiddleware.isOwnerOfItinerary,
  InvitationController.send,
);
router.get('/itineraries/:itineraryId/invitations',
  AuthMiddleware.authenticate, AuthMiddleware.isPlanner, AuthMiddleware.isOwnerOfItinerary,
  InvitationController.listForItinerary,
);
router.get('/me/invitations',
  AuthMiddleware.authenticate,
  InvitationController.listMine,
);
router.post('/invitations/:invitationId/respond',
  AuthMiddleware.authenticate,
  InvitationController.respond,
);
router.delete('/invitations/:invitationId',
  AuthMiddleware.authenticate,
  InvitationController.revoke,
);

// ───────────────────── Check-ins + safety score ─────────────────────
router.post('/itineraries/:itineraryId/check-ins',
  AuthMiddleware.authenticate, AuthMiddleware.isPlanner,
  TripCheckInController.checkIn,
);
router.get('/itineraries/:itineraryId/check-ins',
  AuthMiddleware.authenticate, AuthMiddleware.isPlanner,
  TripCheckInController.listForItinerary,
);
router.get('/planners/:plannerId/safety-score',
  TripCheckInController.plannerSafetyScore,
);
router.post('/admin/safety/scan-suspensions',
  AuthMiddleware.authenticate, AuthMiddleware.isAdmin,
  TripCheckInController.scanAndSuspend,
);

export default router;
