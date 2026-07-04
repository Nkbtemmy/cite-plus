import prisma from '../database/prisma.js';
import logger from '../utils/logger.js';

class ItineraryController {
  static async create(req, res) {
    try {
      const {
        title, description, shortDescription, location, latitude, longitude,
        duration, startDate, endDate, maxParticipants, price, currency,
        highlights, activities, inclusions, exclusions, requirements, thingsToBring,
        imageUrl, imageUrls, videoUrl, difficulty, season, accessibility,
        dailyItinerary, mealsIncluded, transportationMode,
      } = req.body;

      if (!title || !description || !location || !startDate || !endDate || !price) {
        return res.status(400).json({ error: 'title, description, location, startDate, endDate, and price are required.' });
      }

      const itinerary = await prisma.itinerary.create({
        data: {
          title,
          description,
          shortDescription: shortDescription || null,
          location,
          latitude: latitude ? parseFloat(latitude) : null,
          longitude: longitude ? parseFloat(longitude) : null,
          duration: parseInt(duration) || 1,
          startDate: new Date(startDate),
          endDate: new Date(endDate),
          maxParticipants: parseInt(maxParticipants) || 10,
          price: parseFloat(price),
          currency: currency || 'USD',
          highlights: Array.isArray(highlights) ? highlights : [],
          activities: Array.isArray(activities) ? activities : [],
          inclusions: Array.isArray(inclusions) ? inclusions : [],
          exclusions: Array.isArray(exclusions) ? exclusions : [],
          requirements: Array.isArray(requirements) ? requirements : [],
          thingsToBring: Array.isArray(thingsToBring) ? thingsToBring : [],
          imageUrl: imageUrl || null,
          imageUrls: Array.isArray(imageUrls) ? imageUrls : [],
          videoUrl: videoUrl || null,
          difficulty: difficulty || 'MODERATE',
          season: season || null,
          accessibility: accessibility || null,
          dailyItinerary: dailyItinerary || null,
          mealsIncluded: Array.isArray(mealsIncluded) ? mealsIncluded : [],
          transportationMode: Array.isArray(transportationMode) ? transportationMode : [],
          status: 'DRAFT',
          plannerId: req.userId,
        },
        include: {
          planner: { select: { id: true, firstName: true, lastName: true, email: true } },
        },
      });

      return res.status(201).json({
        status: 201,
        message: 'Itinerary created successfully.',
        data: itinerary,
      });
    } catch (error) {
      logger.error('Create itinerary error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async getAll(req, res) {
    try {
      const { status, page = 1, limit = 20 } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);

      const where = {};
      if (status) where.status = status;

      // Non-admin planners only see their own itineraries
      if (req.user?.role === 'PLANNER') {
        where.plannerId = req.userId;
      }

      const [itineraries, total] = await Promise.all([
        prisma.itinerary.findMany({
          where,
          skip,
          take: parseInt(limit),
          orderBy: { createdAt: 'desc' },
          include: {
            planner: { select: { id: true, firstName: true, lastName: true } },
            _count: { select: { bookings: true, reviews: true } },
          },
        }),
        prisma.itinerary.count({ where }),
      ]);

      return res.status(200).json({ data: itineraries, total, page: parseInt(page) });
    } catch (error) {
      logger.error('Get itineraries error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async getPublic(req, res) {
    try {
      const { page = 1, limit = 20, location, difficulty, includeExpired } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);

      // PRIVATE itineraries are never shown in the public list — joiners
      // reach them through their /me/invitations inbox.
      const where = { status: 'PUBLISHED', visibility: 'PUBLIC' };

      // Hide expired itineraries by default (endDate in the past)
      if (includeExpired !== 'true') {
        where.endDate = { gte: new Date() };
      }

      if (location) {
        where.location = { contains: location, mode: 'insensitive' };
      }
      if (difficulty) {
        where.difficulty = difficulty.toUpperCase();
      }

      const [itineraries, total] = await Promise.all([
        prisma.itinerary.findMany({
          where,
          skip,
          take: parseInt(limit),
          orderBy: [{ rating: 'desc' }, { createdAt: 'desc' }],
          include: {
            planner: { select: { id: true, firstName: true, lastName: true } },
            _count: { select: { bookings: true, reviews: true } },
          },
        }),
        prisma.itinerary.count({ where }),
      ]);

      return res.status(200).json({ data: itineraries, total, page: parseInt(page) });
    } catch (error) {
      logger.error('Get public itineraries error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async getOne(req, res) {
    try {
      const { itineraryId } = req.params;

      const itinerary = await prisma.itinerary.findUnique({
        where: { id: itineraryId },
        include: {
          planner: {
            select: { id: true, firstName: true, lastName: true, email: true, bio: true, profileImage: true },
          },
          reviews: {
            include: { user: { select: { id: true, firstName: true, lastName: true } } },
            orderBy: { createdAt: 'desc' },
            take: 10,
          },
          _count: { select: { bookings: true, reviews: true } },
        },
      });

      if (!itinerary) {
        return res.status(404).json({ error: 'Itinerary not found.' });
      }

      // Increment view count asynchronously
      prisma.itinerary.update({
        where: { id: itineraryId },
        data: { viewCount: { increment: 1 } },
      }).catch(() => {});

      return res.status(200).json({ data: itinerary });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async getOnePublic(req, res) {
    try {
      const { itineraryId } = req.params;

      // PRIVATE itinerary access: 404 unless the requester is invited.
      const baseItin = await prisma.itinerary.findFirst({
        where: { id: itineraryId, status: 'PUBLISHED' },
        select: { visibility: true },
      });
      if (!baseItin) {
        return res.status(404).json({ error: 'Itinerary not found.' });
      }
      if (baseItin.visibility === 'PRIVATE') {
        if (!req.userId) {
          return res.status(404).json({ error: 'Itinerary not found.' });
        }
        const invite = await prisma.itineraryInvitation.findUnique({
          where: { itineraryId_invitedUserId: { itineraryId, invitedUserId: req.userId } },
        });
        if (!invite || invite.status === 'REVOKED') {
          return res.status(404).json({ error: 'Itinerary not found.' });
        }
      }

      const itinerary = await prisma.itinerary.findFirst({
        where: { id: itineraryId, status: 'PUBLISHED' },
        include: {
          planner: {
            select: { id: true, firstName: true, lastName: true, bio: true, profileImage: true },
          },
          reviews: {
            include: { user: { select: { id: true, firstName: true, lastName: true } } },
            orderBy: { createdAt: 'desc' },
            take: 10,
          },
          _count: { select: { bookings: true, reviews: true } },
        },
      });

      if (!itinerary) {
        return res.status(404).json({ error: 'Itinerary not found.' });
      }

      prisma.itinerary.update({
        where: { id: itineraryId },
        data: { viewCount: { increment: 1 } },
      }).catch(() => {});

      const isExpired = new Date(itinerary.endDate) < new Date();
      return res.status(200).json({ data: { ...itinerary, isExpired } });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async update(req, res) {
    try {
      const { itineraryId } = req.params;

      // Sanitize update fields
      const allowedFields = [
        'title', 'description', 'shortDescription', 'location', 'latitude', 'longitude',
        'duration', 'startDate', 'endDate', 'maxParticipants', 'price', 'currency',
        'highlights', 'activities', 'inclusions', 'exclusions', 'requirements', 'thingsToBring',
        'imageUrl', 'imageUrls', 'videoUrl', 'difficulty', 'season', 'accessibility',
        'dailyItinerary', 'mealsIncluded', 'transportationMode', 'status',
      ];

      const updates = {};
      for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
          updates[field] = req.body[field];
        }
      }

      if (updates.startDate) updates.startDate = new Date(updates.startDate);
      if (updates.endDate) updates.endDate = new Date(updates.endDate);
      if (updates.price) updates.price = parseFloat(updates.price);

      // ── Phase 1 gate ────────────────────────────────────────────
      // PUBLISHED is reachable only via the admin review flow. Non-admin
      // planners can transition between DRAFT ↔ ARCHIVED / CANCELLED freely.
      if (updates.status === 'PUBLISHED') {
        if (req.user?.role !== 'ADMIN') {
          const current = req.itinerary;
          if (!current || current.reviewStatus !== 'APPROVED') {
            return res.status(403).json({
              error: 'Only admins can publish an itinerary, and only after review approval. Use POST /itineraries/:id/submit-for-review.',
            });
          }
        }
        if (!req.body.publishedAt) updates.publishedAt = new Date();
      }

      // Edits to a published or pending-review itinerary should kick it back
      // for re-review when non-trivial fields change. Keep it simple: any
      // content edit on a PENDING_REVIEW / APPROVED itinerary by the planner
      // resets the review to NOT_SUBMITTED.
      const reviewSensitive = [
        'title', 'description', 'shortDescription', 'location', 'duration',
        'startDate', 'endDate', 'maxParticipants', 'price', 'difficulty',
        'highlights', 'activities', 'inclusions', 'exclusions',
      ];
      const editedSensitive = reviewSensitive.some((f) => updates[f] !== undefined);
      if (editedSensitive && req.user?.role !== 'ADMIN') {
        const current = req.itinerary;
        if (current && (current.reviewStatus === 'PENDING_REVIEW' || current.reviewStatus === 'APPROVED')) {
          updates.reviewStatus = 'NOT_SUBMITTED';
          updates.submittedForReviewAt = null;
          updates.reviewedAt = null;
          updates.reviewedById = null;
          updates.reviewNotes = null;
          // If it was live, take it back to DRAFT — published copy can't
          // silently mutate without admin re-approval.
          if (current.status === 'PUBLISHED') updates.status = 'DRAFT';
        }
      }

      const itinerary = await prisma.itinerary.update({
        where: { id: itineraryId },
        data: updates,
        include: {
          planner: { select: { id: true, firstName: true, lastName: true } },
        },
      });

      return res.status(200).json({
        status: 200,
        message: 'Itinerary updated successfully.',
        data: itinerary,
      });
    } catch (error) {
      logger.error('Update itinerary error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async delete(req, res) {
    try {
      const { itineraryId } = req.params;
      await prisma.itinerary.delete({ where: { id: itineraryId } });
      return res.status(200).json({ message: 'Itinerary deleted successfully.' });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async addReview(req, res) {
    try {
      const { itineraryId } = req.params;
      const { rating, title, comment } = req.body;

      if (!rating || rating < 1 || rating > 5) {
        return res.status(400).json({ error: 'Rating must be between 1 and 5.' });
      }

      const existing = await prisma.review.findUnique({
        where: { userId_itineraryId: { userId: req.userId, itineraryId } },
      });
      if (existing) {
        return res.status(400).json({ error: 'You have already reviewed this itinerary.' });
      }

      // ── Phase 5 — Verified-attendance guard ─────────────────────
      // The user must have a CONFIRMED booking on this itinerary AND a
      // TripCheckIn for that booking. Without check-in, anyone could
      // book + cancel + still leave a review.
      const verified = await prisma.booking.findFirst({
        where: {
          userId: req.userId,
          itineraryId,
          status: { in: ['CONFIRMED', 'COMPLETED'] },
          checkIn: { isNot: null },
        },
        select: { id: true },
      });
      if (!verified) {
        return res.status(403).json({
          error: 'Reviews are limited to joiners who actually attended this trip.',
        });
      }

      const review = await prisma.review.create({
        data: { userId: req.userId, itineraryId, rating: parseInt(rating), title, comment },
        include: { user: { select: { firstName: true, lastName: true } } },
      });

      // Update itinerary aggregate rating
      const { _avg, _count } = await prisma.review.aggregate({
        where: { itineraryId },
        _avg: { rating: true },
        _count: { rating: true },
      });

      await prisma.itinerary.update({
        where: { id: itineraryId },
        data: { rating: _avg.rating, reviewCount: _count.rating },
      });

      return res.status(201).json({ message: 'Review added successfully.', data: review });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }
}

export default ItineraryController;
