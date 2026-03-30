import { decodeToken } from '../utility/jwt.js';
import prisma from '../database/prisma.js';

class AuthMiddleware {
  static async authenticate(req, res, next) {
    try {
      const authHeader = req.header('Authorization');
      if (!authHeader) {
        return res.status(401).json({ error: 'Access denied. No token provided.' });
      }

      const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;
      const decoded = decodeToken(token);

      const user = await prisma.user.findUnique({ where: { id: decoded.id } });
      if (!user) {
        return res.status(401).json({ error: 'User not found or session invalid.' });
      }

      req.user = user;
      req.userId = decoded.id;
      next();
    } catch (err) {
      if (err.message === 'jwt expired') {
        return res.status(401).json({ error: 'Token expired. Please log in again.' });
      }
      return res.status(401).json({ error: 'Invalid token.' });
    }
  }

  static isPlanner(req, res, next) {
    if (req.user?.role !== 'PLANNER' && req.user?.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Only planners or admins can perform this action.' });
    }
    next();
  }

  // Keep isCreator as alias for backward compatibility
  static isCreator(req, res, next) {
    return AuthMiddleware.isPlanner(req, res, next);
  }

  static isAdmin(req, res, next) {
    if (req.user?.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Admin access required.' });
    }
    next();
  }

  static async isOwnerOfItinerary(req, res, next) {
    try {
      const { itineraryId } = req.params;

      const itinerary = await prisma.itinerary.findUnique({ where: { id: itineraryId } });
      if (!itinerary) {
        return res.status(404).json({ error: 'Itinerary not found.' });
      }

      if (itinerary.plannerId !== req.userId && req.user?.role !== 'ADMIN') {
        return res.status(403).json({ error: 'You do not own this itinerary.' });
      }

      req.itinerary = itinerary;
      next();
    } catch (error) {
      return res.status(500).json({ error: 'Server error checking ownership.' });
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

  static verifyPasswordResetToken(req, res, next) {
    try {
      const { token } = req.params;
      const decoded = decodeToken(token);
      req.decoded = decoded;
      next();
    } catch (err) {
      return res.status(400).json({ error: 'Invalid or expired reset link.' });
    }
  }
}

export default AuthMiddleware;
