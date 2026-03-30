import { collections } from '../database/index.js';

class ItineraryController {
  /**
   * @swagger
   * /api/v1/itineraries:
   *   post:
   *     tags: [Itineraries]
   *     summary: Create a new itinerary
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/CreateItinerary'
   *     responses:
   *       201:
   *         description: Itinerary created successfully
   */
  static async create(req, res) {
    try {
      const itinerariesRef = collections.itineraries();
      const newRef = itinerariesRef.doc();

      await newRef.set({
        ...req.body,
        userId: req.userId,
        creatorName: `${req.user.first_name} ${req.user.last_name}`,
        stage: 'Pending',
        subscriberCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      return res.status(201).json({
        status: 201,
        message: 'Itinerary created successfully.',
        data: { id: newRef.id, ...req.body }
      });
    } catch (error) {
      console.error('Create itinerary error:', error);
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  /**
   * @swagger
   * /api/v1/itineraries:
   *   get:
   *     tags: [Itineraries]
   *     summary: Get all itineraries (authenticated)
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: page
   *         schema:
   *           type: integer
   *           default: 1
   *       - in: query
   *         name: limit
   *         schema:
   *           type: integer
   *           default: 10
   *       - in: query
   *         name: status
   *         schema:
   *           type: string
   *           enum: [Public, Private, Draft]
   *     responses:
   *       200:
   *         description: List of itineraries
   */
  static async getAll(req, res) {
    try {
      const itinerariesRef = collections.itineraries();
      const { status } = req.query;

      let query = itinerariesRef.orderBy('createdAt', 'desc');
      if (status) {
        query = query.where('status', '==', status);
      }

      const snapshot = await query.get();
      const itineraries = [];
      snapshot.forEach(doc => {
        itineraries.push({ id: doc.id, ...doc.data() });
      });

      return res.status(200).json({ data: itineraries, total: itineraries.length });
    } catch (error) {
      console.error('Get itineraries error:', error);
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  /**
   * @swagger
   * /api/v1/itineraries/public:
   *   get:
   *     tags: [Itineraries]
   *     summary: Get all public itineraries (no auth required)
   *     responses:
   *       200:
   *         description: List of public itineraries
   */
  static async getPublic(req, res) {
    try {
      const itinerariesRef = collections.itineraries();
      const snapshot = await itinerariesRef.where('status', '==', 'Public').orderBy('createdAt', 'desc').get();

      const itineraries = [];
      snapshot.forEach(doc => {
        const data = doc.data();
        const { userId, ...safeData } = data;
        itineraries.push({ id: doc.id, ...safeData });
      });

      return res.status(200).json({ data: itineraries, total: itineraries.length });
    } catch (error) {
      console.error('Get public itineraries error:', error);
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  /**
   * @swagger
   * /api/v1/itineraries/{itineraryId}:
   *   get:
   *     tags: [Itineraries]
   *     summary: Get a single itinerary
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: itineraryId
   *         required: true
   *         schema:
   *           type: string
   *     responses:
   *       200:
   *         description: Itinerary details
   */
  static async getOne(req, res) {
    try {
      return res.status(200).json({ data: req.itinerary });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  /**
   * @swagger
   * /api/v1/itineraries/{itineraryId}:
   *   patch:
   *     tags: [Itineraries]
   *     summary: Update an itinerary
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: itineraryId
   *         required: true
   *         schema:
   *           type: string
   *     responses:
   *       200:
   *         description: Itinerary updated
   */
  static async update(req, res) {
    try {
      const { itineraryId } = req.params;
      const itinerariesRef = collections.itineraries();

      await itinerariesRef.doc(itineraryId).update({
        ...req.body,
        updatedAt: new Date().toISOString()
      });

      return res.status(200).json({
        status: 200,
        message: `Itinerary updated successfully.`
      });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  /**
   * @swagger
   * /api/v1/itineraries/{itineraryId}:
   *   delete:
   *     tags: [Itineraries]
   *     summary: Delete an itinerary
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: itineraryId
   *         required: true
   *         schema:
   *           type: string
   *     responses:
   *       200:
   *         description: Itinerary deleted
   */
  static async delete(req, res) {
    try {
      const { itineraryId } = req.params;
      const itinerariesRef = collections.itineraries();
      await itinerariesRef.doc(itineraryId).delete();

      return res.status(200).json({ message: 'Itinerary deleted successfully.' });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }
}

export default ItineraryController;