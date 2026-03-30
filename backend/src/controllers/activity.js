import { collections } from '../database/index.js';
import logger from '../utils/logger.js';

class ActivityController {
    /**
     * @swagger
     * /api/v1/activities:
     *   post:
     *     tags: [Activities]
     *     summary: Create a new tourism activity
     *     description: Event planners can create activities like hiking, cultural visits, etc.
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/CreateActivity'
     *     responses:
     *       201:
     *         description: Activity created successfully
     */
    static async create(req, res) {
        try {
            const activitiesRef = collections.activities();
            const newRef = activitiesRef.doc();

            await newRef.set({
                ...req.body,
                creatorId: req.userId,
                creatorName: `${req.user.first_name} ${req.user.last_name}`,
                currentParticipants: 0,
                status: 'upcoming',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            });

            return res.status(201).json({
                status: 201,
                message: 'Activity created successfully.',
                data: { id: newRef.id, ...req.body }
            });
        } catch (error) {
            console.error('Create activity error:', error);
            return res.status(500).json({ error: 'Internal server error.' });
        }
    }

    /**
     * @swagger
     * /api/v1/activities:
     *   get:
     *     tags: [Activities]
     *     summary: Get all activities (public)
     *     parameters:
     *       - in: query
     *         name: type
     *         schema:
     *           type: string
     *           enum: [hiking, cultural_visit, adventure, city_tour, wildlife, water_sport, camping, photography, culinary, other]
     *       - in: query
     *         name: difficulty
     *         schema:
     *           type: string
     *           enum: [easy, moderate, hard, expert]
     *       - in: query
     *         name: status
     *         schema:
     *           type: string
     *           enum: [upcoming, ongoing, completed, cancelled]
     *     responses:
     *       200:
     *         description: List of activities
     */
    static async getAll(req, res) {
        try {
            const activitiesRef = collections.activities();
            let query = activitiesRef.orderBy('createdAt', 'desc');

            const { type, difficulty, status } = req.query;
            // Note: Firestore requires composite indexes for multiple where clauses
            // For filtering, we'll filter in-memory for now

            const snapshot = await query.get();
            let activities = [];
            snapshot.forEach(doc => {
                activities.push({ id: doc.id, ...doc.data() });
            });

            // Apply filters
            if (type) activities = activities.filter(a => a.type === type);
            if (difficulty) activities = activities.filter(a => a.difficulty === difficulty);
            if (status) activities = activities.filter(a => a.status === status);

            return res.status(200).json({ data: activities, total: activities.length });
        } catch (error) {
            console.error('Get activities error:', error);
            return res.status(500).json({ error: 'Internal server error.' });
        }
    }

    /**
     * @swagger
     * /api/v1/activities/{activityId}:
     *   get:
     *     tags: [Activities]
     *     summary: Get a single activity
     *     parameters:
     *       - in: path
     *         name: activityId
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Activity details with subscriptions
     */
    static async getOne(req, res) {
        try {
            const { activityId } = req.params;
            const activitiesRef = collections.activities();
            const doc = await activitiesRef.doc(activityId).get();

            if (!doc.exists) {
                return res.status(404).json({ error: 'Activity not found.' });
            }

            // Get subscription count
            const subsRef = collections.subscriptions();
            const subsSnap = await subsRef.where('activityId', '==', activityId).where('status', '==', 'confirmed').get();

            return res.status(200).json({
                data: {
                    id: doc.id,
                    ...doc.data(),
                    subscriberCount: subsSnap.size
                }
            });
        } catch (error) {
            return res.status(500).json({ error: 'Internal server error.' });
        }
    }

    /**
     * @swagger
     * /api/v1/activities/{activityId}:
     *   patch:
     *     tags: [Activities]
     *     summary: Update an activity
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: activityId
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Activity updated
     */
    static async update(req, res) {
        try {
            const { activityId } = req.params;
            const activitiesRef = collections.activities();

            await activitiesRef.doc(activityId).update({
                ...req.body,
                updatedAt: new Date().toISOString()
            });

            return res.status(200).json({ message: 'Activity updated successfully.' });
        } catch (error) {
            return res.status(500).json({ error: 'Internal server error.' });
        }
    }

    /**
     * @swagger
     * /api/v1/activities/{activityId}:
     *   delete:
     *     tags: [Activities]
     *     summary: Delete an activity
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: activityId
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Activity deleted
     */
    static async delete(req, res) {
        try {
            const { activityId } = req.params;
            const activitiesRef = collections.activities();

            // Also delete related subscriptions
            const subsRef = collections.subscriptions();
            const subsSnap = await subsRef.where('activityId', '==', activityId).get();
            const batch = activitiesRef.firestore.batch();
            subsSnap.forEach(doc => batch.delete(doc.ref));
            batch.delete(activitiesRef.doc(activityId));
            await batch.commit();

            return res.status(200).json({ message: 'Activity and related subscriptions deleted.' });
        } catch (error) {
            return res.status(500).json({ error: 'Internal server error.' });
        }
    }

    /**
     * @swagger
     * /api/v1/activities/{activityId}/subscribe:
     *   post:
     *     tags: [Activities]
     *     summary: Subscribe to an activity
     *     description: Users can subscribe/join an activity
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: activityId
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             properties:
     *               participants:
     *                 type: integer
     *                 default: 1
     *               notes:
     *                 type: string
     *               contact_phone:
     *                 type: string
     *     responses:
     *       201:
     *         description: Subscribed successfully
     *       400:
     *         description: Already subscribed or activity full
     */
    static async subscribe(req, res) {
        try {
            const { activityId } = req.params;
            const { participants = 1, notes = '', contact_phone = '' } = req.body;

            const activitiesRef = collections.activities();
            const activityDoc = await activitiesRef.doc(activityId).get();

            if (!activityDoc.exists) {
                return res.status(404).json({ error: 'Activity not found.' });
            }

            const activity = activityDoc.data();
            if (activity.status === 'cancelled') {
                return res.status(400).json({ error: 'This activity has been cancelled.' });
            }
            if (activity.status === 'completed') {
                return res.status(400).json({ error: 'This activity has already ended.' });
            }

            // Check if already subscribed
            const subsRef = collections.subscriptions();
            const existingSub = await subsRef
                .where('activityId', '==', activityId)
                .where('userId', '==', req.userId)
                .where('status', '==', 'confirmed')
                .limit(1)
                .get();

            if (!existingSub.empty) {
                return res.status(400).json({ error: 'You are already subscribed to this activity.' });
            }

            // Use Firestore transaction for atomic capacity check and subscription creation
            const transaction = db.transaction();
            let subscription;

            try {
                await transaction.run(async (transaction) => {
                    // Read current activity state
                    const activityDoc = await transaction.get(activitiesRef.doc(activityId));
                    if (!activityDoc.exists) {
                        throw new Error('Activity not found');
                    }

                    const activity = activityDoc.data();

                    // Read all confirmed subscriptions (within transaction)
                    const currentSubs = await transaction.get(
                        subsRef
                            .where('activityId', '==', activityId)
                            .where('status', '==', 'confirmed')
                    );

                    let totalParticipants = 0;
                    currentSubs.forEach(doc => {
                        totalParticipants += doc.data().participants || 1;
                    });

                    // Atomic check: verify capacity hasn't been exceeded
                    if (totalParticipants + participants > activity.max_participants) {
                        throw new Error(
                            `Not enough spots. ${activity.max_participants - totalParticipants} spots remaining.`
                        );
                    }

                    // Create new subscription
                    const newSubRef = subsRef.doc();
                    transaction.set(newSubRef, {
                        activityId,
                        userId: req.userId,
                        userName: `${req.user.first_name} ${req.user.last_name}`,
                        userEmail: req.user.email,
                        participants,
                        notes,
                        contact_phone,
                        status: 'confirmed',
                        subscribedAt: new Date().toISOString(),
                    });

                    // Update activity participant count atomically
                    transaction.update(activitiesRef.doc(activityId), {
                        currentParticipants: totalParticipants + participants
                    });

                    subscription = newSubRef;
                });

                return res.status(201).json({
                    status: 201,
                    message: 'Successfully subscribed to the activity!',
                    data: { subscriptionId: subscription.id, activityTitle: activity.title }
                });
            } catch (error) {
                if (error.message.includes('Not enough spots')) {
                    return res.status(400).json({
                        error: error.message
                    });
                }
                throw error;
            }
        } catch (error) {
            logger.error('Subscribe error', { message: error.message });
            return res.status(500).json({ error: 'Internal server error.' });
        }
    }

    /**
     * @swagger
     * /api/v1/activities/{activityId}/unsubscribe:
     *   delete:
     *     tags: [Activities]
     *     summary: Unsubscribe from an activity
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: activityId
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Unsubscribed successfully
     */
    static async unsubscribe(req, res) {
        try {
            const { activityId } = req.params;
            const subsRef = collections.subscriptions();
            const snapshot = await subsRef
                .where('activityId', '==', activityId)
                .where('userId', '==', req.userId)
                .where('status', '==', 'confirmed')
                .limit(1)
                .get();

            if (snapshot.empty) {
                return res.status(404).json({ error: 'Subscription not found.' });
            }

            let participantCount = 0;
            for (const doc of snapshot.docs) {
                participantCount = doc.data().participants || 1;
                await doc.ref.update({ status: 'cancelled', cancelledAt: new Date().toISOString() });
            }

            // Update participant count
            const activitiesRef = collections.activities();
            const activityDoc = await activitiesRef.doc(activityId).get();
            if (activityDoc.exists) {
                const current = activityDoc.data().currentParticipants || 0;
                await activitiesRef.doc(activityId).update({
                    currentParticipants: Math.max(0, current - participantCount)
                });
            }

            return res.status(200).json({ message: 'Successfully unsubscribed from the activity.' });
        } catch (error) {
            return res.status(500).json({ error: 'Internal server error.' });
        }
    }

    /**
     * @swagger
     * /api/v1/activities/{activityId}/subscribers:
     *   get:
     *     tags: [Activities]
     *     summary: Get subscribers of an activity (creator/admin only)
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: activityId
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: List of subscribers
     */
    static async getSubscribers(req, res) {
        try {
            const { activityId } = req.params;
            const subsRef = collections.subscriptions();
            const snapshot = await subsRef
                .where('activityId', '==', activityId)
                .orderBy('subscribedAt', 'desc')
                .get();

            const subscribers = [];
            snapshot.forEach(doc => {
                subscribers.push({ id: doc.id, ...doc.data() });
            });

            return res.status(200).json({ data: subscribers, total: subscribers.length });
        } catch (error) {
            return res.status(500).json({ error: 'Internal server error.' });
        }
    }

    /**
     * @swagger
     * /api/v1/activities/my-subscriptions:
     *   get:
     *     tags: [Activities]
     *     summary: Get current user's activity subscriptions
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       200:
     *         description: List of subscribed activities
     */
    static async getMySubscriptions(req, res) {
        try {
            const subsRef = collections.subscriptions();
            const snapshot = await subsRef
                .where('userId', '==', req.userId)
                .orderBy('subscribedAt', 'desc')
                .get();

            const subscriptions = [];
            for (const doc of snapshot.docs) {
                const subData = doc.data();
                const activitiesRef = collections.activities();
                const activityDoc = await activitiesRef.doc(subData.activityId).get();

                subscriptions.push({
                    subscriptionId: doc.id,
                    ...subData,
                    activity: activityDoc.exists ? { id: activityDoc.id, ...activityDoc.data() } : null
                });
            }

            return res.status(200).json({ data: subscriptions, total: subscriptions.length });
        } catch (error) {
            return res.status(500).json({ error: 'Internal server error.' });
        }
    }

    /**
     * @swagger
     * /api/v1/activities/types:
     *   get:
     *     tags: [Activities]
     *     summary: Get available activity types
     *     responses:
     *       200:
     *         description: List of activity types
     */
    static async getTypes(_req, res) {
        const types = [
            { value: 'hiking', label: 'Hiking', icon: '🥾', description: 'Mountain trails and nature walks' },
            { value: 'cultural_visit', label: 'Cultural Visit', icon: '🏛️', description: 'Museums, heritage sites, and cultural experiences' },
            { value: 'adventure', label: 'Adventure', icon: '🧗', description: 'Rock climbing, zip-lining, and extreme sports' },
            { value: 'city_tour', label: 'City Tour', icon: '🏙️', description: 'Guided city walks and urban exploration' },
            { value: 'wildlife', label: 'Wildlife Safari', icon: '🦁', description: 'National parks and wildlife viewing' },
            { value: 'water_sport', label: 'Water Sport', icon: '🚣', description: 'Kayaking, canoeing, and water activities' },
            { value: 'camping', label: 'Camping', icon: '⛺', description: 'Overnight outdoor camping experiences' },
            { value: 'photography', label: 'Photography', icon: '📸', description: 'Photography tours and workshops' },
            { value: 'culinary', label: 'Culinary', icon: '🍳', description: 'Food tours and cooking classes' },
            { value: 'other', label: 'Other', icon: '🎯', description: 'Other unique experiences' },
        ];
        return res.status(200).json({ data: types });
    }
}

export default ActivityController;
