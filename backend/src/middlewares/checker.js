import { decodeToken } from '../utility/jwt.js';
import { collections } from '../database/index.js';

class AuthMiddleware {
    static async authenticate(req, res, next) {
        try {
            const authHeader = req.header('Authorization');
            if (!authHeader) {
                return res.status(401).json({ error: 'Access denied. No token provided.' });
            }

            const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;
            const decoded = decodeToken(token);

            const usersRef = collections.users();
            if (!usersRef) {
                return res.status(503).json({ error: 'Database service unavailable' });
            }

            const userSnap = await usersRef.doc(decoded.id).get();
            if (!userSnap.exists) {
                return res.status(401).json({ error: 'User not found' });
            }

            const userData = userSnap.data();
            if (!userData.isLoggedIn) {
                return res.status(401).json({ error: 'Session expired. Please log in again.' });
            }

            req.user = { id: decoded.id, ...userData };
            req.userId = decoded.id;
            next();
        } catch (err) {
            if (err.message === 'jwt expired') {
                return res.status(401).json({ error: 'Token expired. Please log in again.' });
            }
            return res.status(401).json({ error: 'Invalid token.' });
        }
    }

    static async isCreator(req, res, next) {
        if (req.user?.role !== 'creator' && req.user?.role !== 'admin') {
            return res.status(403).json({ error: 'Only event planners can perform this action.' });
        }
        next();
    }

    static async isAdmin(req, res, next) {
        if (req.user?.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required.' });
        }
        next();
    }

    static async isOwnerOfItinerary(req, res, next) {
        try {
            const { itineraryId } = req.params;
            const itineraryRef = collections.itineraries();
            const doc = await itineraryRef.doc(itineraryId).get();

            if (!doc.exists) {
                return res.status(404).json({ error: 'Itinerary not found.' });
            }

            if (doc.data().userId !== req.userId && req.user?.role !== 'admin') {
                return res.status(403).json({ error: 'You do not own this itinerary.' });
            }

            req.itinerary = { id: doc.id, ...doc.data() };
            next();
        } catch (error) {
            return res.status(500).json({ error: 'Server error checking ownership.' });
        }
    }

    static async isOwnerOfEvent(req, res, next) {
        try {
            const { eventId } = req.params;
            const eventsRef = collections.events();
            const doc = await eventsRef.doc(eventId).get();

            if (!doc.exists) {
                return res.status(404).json({ error: 'Event not found.' });
            }

            if (doc.data().userId !== req.userId && req.user?.role !== 'admin') {
                return res.status(403).json({ error: 'You do not own this event.' });
            }

            req.event = { id: doc.id, ...doc.data() };
            next();
        } catch (error) {
            return res.status(500).json({ error: 'Server error checking event ownership.' });
        }
    }

    static async isOwnerOfActivity(req, res, next) {
        try {
            const { activityId } = req.params;
            const activitiesRef = collections.activities();
            const doc = await activitiesRef.doc(activityId).get();

            if (!doc.exists) {
                return res.status(404).json({ error: 'Activity not found.' });
            }

            if (doc.data().creatorId !== req.userId && req.user?.role !== 'admin') {
                return res.status(403).json({ error: 'You do not own this activity.' });
            }

            req.activity = { id: doc.id, ...doc.data() };
            next();
        } catch (error) {
            return res.status(500).json({ error: 'Server error checking activity ownership.' });
        }
    }

    static verifyEmailToken(req, res, next) {
        try {
            const { token } = req.params;
            const decoded = decodeToken(token);
            req.decoded = decoded;
            next();
        } catch (err) {
            return res.status(400).json({ error: 'Invalid or expired verification link.' });
        }
    }

    static async userExists(req, res, next) {
        try {
            const { email } = req.body;
            const usersRef = collections.users();
            const snapshot = await usersRef.where('email', '==', email).limit(1).get();

            if (snapshot.empty) {
                return res.status(404).json({ error: 'No account found with this email.' });
            }

            let userData;
            snapshot.forEach(doc => {
                userData = { id: doc.id, ...doc.data() };
            });
            req.foundUser = userData;
            next();
        } catch (error) {
            return res.status(500).json({ error: 'Server error.' });
        }
    }

    static async isVerified(req, res, next) {
        if (!req.foundUser?.isConfirmed) {
            return res.status(403).json({ error: 'Please verify your email address first.' });
        }
        next();
    }
}

export default AuthMiddleware;
