import { collections } from '../database/index.js';

class EventController {
  /**
   * @swagger
   * /api/v1/itinerary/{itineraryId}/events:
   *   post:
   *     tags: [Events]
   *     summary: Create a daily event on an itinerary
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: itineraryId
   *         required: true
   *         schema:
   *           type: string
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/CreateEvent'
   *     responses:
   *       201:
   *         description: Event created successfully
   */
  static async create(req, res) {
    try {
      const { itineraryId } = req.params;
      const eventsRef = collections.events();
      const sitesRef = collections.sites();

      // Check if site exists and get its category
      let category = null;
      if (req.body.site) {
        const siteSnap = await sitesRef.where('Name', '==', req.body.site).limit(1).get();
        if (!siteSnap.empty) {
          siteSnap.forEach(doc => { category = doc.data().Categories; });
        }
      }

      const newRef = eventsRef.doc();
      await newRef.set({
        ...req.body,
        userId: req.userId,
        itineraryId,
        category,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      return res.status(201).json({
        status: 201,
        message: `Event created successfully for itinerary ${itineraryId}.`,
        data: { id: newRef.id, ...req.body, category }
      });
    } catch (error) {
      console.error('Create event error:', error);
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  /**
   * @swagger
   * /api/v1/events:
   *   get:
   *     tags: [Events]
   *     summary: Get all events
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: List of events
   */
  static async getAll(req, res) {
    try {
      const eventsRef = collections.events();
      const snapshot = await eventsRef.orderBy('createdAt', 'desc').get();

      const events = [];
      snapshot.forEach(doc => {
        events.push({ id: doc.id, ...doc.data() });
      });

      return res.status(200).json({ data: events, total: events.length });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  /**
   * @swagger
   * /api/v1/events/{eventId}:
   *   patch:
   *     tags: [Events]
   *     summary: Update an event
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: eventId
   *         required: true
   *         schema:
   *           type: string
   *     responses:
   *       200:
   *         description: Event updated
   */
  static async update(req, res) {
    try {
      const { eventId } = req.params;
      const eventsRef = collections.events();

      await eventsRef.doc(eventId).update({
        ...req.body,
        updatedAt: new Date().toISOString()
      });

      return res.status(200).json({ message: `Event ${eventId} updated successfully.` });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  /**
   * @swagger
   * /api/v1/events/{eventId}:
   *   delete:
   *     tags: [Events]
   *     summary: Delete an event
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: eventId
   *         required: true
   *         schema:
   *           type: string
   *     responses:
   *       200:
   *         description: Event deleted
   */
  static async delete(req, res) {
    try {
      const { eventId } = req.params;
      const eventsRef = collections.events();
      await eventsRef.doc(eventId).delete();

      return res.status(200).json({ message: 'Event deleted successfully.' });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }
}

export default EventController;