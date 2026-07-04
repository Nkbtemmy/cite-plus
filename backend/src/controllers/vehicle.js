import prisma from '../database/prisma.js';
import logger from '../utils/logger.js';

function isFutureDate(v) {
  if (!v) return false;
  const d = new Date(v);
  return !Number.isNaN(d.getTime()) && d > new Date();
}

/**
 * Returns a list of expiry issues for a vehicle. Empty array = good to go.
 * Used by Phase 2 gate on itinerary publish and Phase 1 itinerary review.
 */
export function vehicleExpiryIssues(vehicle, now = new Date()) {
  const issues = [];
  if (!vehicle) return ['vehicle is missing'];
  if (!vehicle.insuranceUrl || !vehicle.insuranceExpiresAt) {
    issues.push('insurance document missing');
  } else if (new Date(vehicle.insuranceExpiresAt) < now) {
    issues.push('insurance has expired');
  }
  if (!vehicle.inspectionUrl || !vehicle.inspectionExpiresAt) {
    issues.push('inspection document missing');
  } else if (new Date(vehicle.inspectionExpiresAt) < now) {
    issues.push('inspection has expired');
  }
  if (!vehicle.driverLicenseUrl) {
    issues.push('driver licence document missing');
  }
  if (!vehicle.attestsNoDuiPast5Y) {
    issues.push('driver fitness attestation missing');
  }
  return issues;
}

class VehicleController {
  // GET /api/v1/planner/vehicles — list the requester's own vehicles.
  static async list(req, res) {
    try {
      const vehicles = await prisma.vehicle.findMany({
        where: { ownerId: req.userId },
        orderBy: { createdAt: 'desc' },
      });
      return res.status(200).json({ data: vehicles });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // GET /api/v1/planner/vehicles/:vehicleId
  static async getOne(req, res) {
    try {
      const { vehicleId } = req.params;
      const vehicle = await prisma.vehicle.findFirst({
        where: { id: vehicleId, ownerId: req.userId },
      });
      if (!vehicle) return res.status(404).json({ error: 'Vehicle not found.' });
      return res.status(200).json({
        data: { ...vehicle, expiryIssues: vehicleExpiryIssues(vehicle) },
      });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // POST /api/v1/planner/vehicles
  static async create(req, res) {
    try {
      const {
        make, model, year, plateNumber, seats, color,
        insuranceUrl, insuranceExpiresAt,
        inspectionUrl, inspectionExpiresAt,
        driverLicenseUrl,
        attestsNoDuiPast5Y,
      } = req.body;

      if (!make?.trim() || !model?.trim() || !plateNumber?.trim()) {
        return res.status(400).json({ error: 'make, model, and plateNumber are required.' });
      }
      const yr = parseInt(year);
      if (!Number.isInteger(yr) || yr < 1980 || yr > (new Date().getFullYear() + 1)) {
        return res.status(400).json({ error: 'year is not within an acceptable range.' });
      }
      const seatsNum = parseInt(seats);
      if (!Number.isInteger(seatsNum) || seatsNum < 1 || seatsNum > 60) {
        return res.status(400).json({ error: 'seats must be between 1 and 60.' });
      }
      if (insuranceExpiresAt && !isFutureDate(insuranceExpiresAt)) {
        return res.status(400).json({ error: 'insuranceExpiresAt must be a future date.' });
      }
      if (inspectionExpiresAt && !isFutureDate(inspectionExpiresAt)) {
        return res.status(400).json({ error: 'inspectionExpiresAt must be a future date.' });
      }

      try {
        const vehicle = await prisma.vehicle.create({
          data: {
            ownerId: req.userId,
            make: make.trim(),
            model: model.trim(),
            year: yr,
            plateNumber: plateNumber.trim().toUpperCase(),
            seats: seatsNum,
            color: color?.trim() || null,
            insuranceUrl: insuranceUrl?.trim() || null,
            insuranceExpiresAt: insuranceExpiresAt ? new Date(insuranceExpiresAt) : null,
            inspectionUrl: inspectionUrl?.trim() || null,
            inspectionExpiresAt: inspectionExpiresAt ? new Date(inspectionExpiresAt) : null,
            driverLicenseUrl: driverLicenseUrl?.trim() || null,
            attestsNoDuiPast5Y: Boolean(attestsNoDuiPast5Y),
            attestedAt: attestsNoDuiPast5Y ? new Date() : null,
          },
        });

        await prisma.legalAuditLog.create({
          data: {
            actorUserId: req.userId,
            action: 'VEHICLE_REGISTERED',
            subjectType: 'Vehicle',
            subjectId: vehicle.id,
            payload: { plateNumber: vehicle.plateNumber, make: vehicle.make, model: vehicle.model },
            ipAddress: req.ip,
            userAgent: req.get('user-agent') || null,
          },
        });

        return res.status(201).json({ data: vehicle });
      } catch (e) {
        if (e.code === 'P2002') {
          return res.status(409).json({ error: 'You already registered this plate number.' });
        }
        throw e;
      }
    } catch (error) {
      logger.error('Create vehicle error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // PATCH /api/v1/planner/vehicles/:vehicleId
  static async update(req, res) {
    try {
      const { vehicleId } = req.params;
      const existing = await prisma.vehicle.findFirst({
        where: { id: vehicleId, ownerId: req.userId },
      });
      if (!existing) return res.status(404).json({ error: 'Vehicle not found.' });

      const patch = {};
      const setIf = (key, value) => {
        if (value !== undefined) patch[key] = value;
      };
      setIf('make', req.body.make?.trim());
      setIf('model', req.body.model?.trim());
      if (req.body.year !== undefined) {
        const yr = parseInt(req.body.year);
        if (!Number.isInteger(yr) || yr < 1980 || yr > (new Date().getFullYear() + 1)) {
          return res.status(400).json({ error: 'year is not within an acceptable range.' });
        }
        patch.year = yr;
      }
      if (req.body.plateNumber !== undefined) patch.plateNumber = req.body.plateNumber.trim().toUpperCase();
      if (req.body.seats !== undefined) {
        const seatsNum = parseInt(req.body.seats);
        if (!Number.isInteger(seatsNum) || seatsNum < 1 || seatsNum > 60) {
          return res.status(400).json({ error: 'seats must be between 1 and 60.' });
        }
        patch.seats = seatsNum;
      }
      setIf('color', req.body.color?.trim() || null);
      setIf('insuranceUrl', req.body.insuranceUrl?.trim() || null);
      setIf('inspectionUrl', req.body.inspectionUrl?.trim() || null);
      setIf('driverLicenseUrl', req.body.driverLicenseUrl?.trim() || null);
      if (req.body.insuranceExpiresAt !== undefined) {
        if (req.body.insuranceExpiresAt && !isFutureDate(req.body.insuranceExpiresAt)) {
          return res.status(400).json({ error: 'insuranceExpiresAt must be a future date.' });
        }
        patch.insuranceExpiresAt = req.body.insuranceExpiresAt ? new Date(req.body.insuranceExpiresAt) : null;
      }
      if (req.body.inspectionExpiresAt !== undefined) {
        if (req.body.inspectionExpiresAt && !isFutureDate(req.body.inspectionExpiresAt)) {
          return res.status(400).json({ error: 'inspectionExpiresAt must be a future date.' });
        }
        patch.inspectionExpiresAt = req.body.inspectionExpiresAt ? new Date(req.body.inspectionExpiresAt) : null;
      }
      if (req.body.attestsNoDuiPast5Y !== undefined) {
        patch.attestsNoDuiPast5Y = Boolean(req.body.attestsNoDuiPast5Y);
        patch.attestedAt = req.body.attestsNoDuiPast5Y ? new Date() : null;
      }

      try {
        const vehicle = await prisma.vehicle.update({ where: { id: vehicleId }, data: patch });
        return res.status(200).json({
          data: { ...vehicle, expiryIssues: vehicleExpiryIssues(vehicle) },
        });
      } catch (e) {
        if (e.code === 'P2002') {
          return res.status(409).json({ error: 'You already registered this plate number.' });
        }
        throw e;
      }
    } catch (error) {
      logger.error('Update vehicle error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // DELETE /api/v1/planner/vehicles/:vehicleId
  static async remove(req, res) {
    try {
      const { vehicleId } = req.params;
      const existing = await prisma.vehicle.findFirst({
        where: { id: vehicleId, ownerId: req.userId },
      });
      if (!existing) return res.status(404).json({ error: 'Vehicle not found.' });

      // Refuse to delete a vehicle that's currently linked to a non-archived
      // itinerary — would orphan the safety chain.
      const inUse = await prisma.itinerary.count({
        where: {
          vehicleId,
          status: { in: ['DRAFT', 'PUBLISHED'] },
        },
      });
      if (inUse > 0) {
        return res.status(400).json({
          error: 'Vehicle is linked to one or more active itineraries. Unlink it first.',
        });
      }

      await prisma.vehicle.delete({ where: { id: vehicleId } });
      return res.status(200).json({ message: 'Vehicle deleted.' });
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }

  // POST /api/v1/itineraries/:itineraryId/vehicle
  // Body: { vehicleId | null }
  static async assignToItinerary(req, res) {
    try {
      const itinerary = req.itinerary; // from isOwnerOfItinerary
      const { vehicleId } = req.body;

      if (itinerary.status === 'PUBLISHED' && req.user?.role !== 'ADMIN') {
        return res.status(400).json({ error: 'Cannot change vehicle on a published itinerary.' });
      }

      if (vehicleId === null) {
        const updated = await prisma.itinerary.update({
          where: { id: itinerary.id },
          data: { vehicleId: null },
        });
        return res.status(200).json({ data: updated });
      }

      const vehicle = await prisma.vehicle.findFirst({
        where: { id: vehicleId, ownerId: req.userId },
      });
      if (!vehicle) {
        return res.status(404).json({ error: 'Vehicle not found in your fleet.' });
      }
      if (vehicle.seats < itinerary.maxParticipants) {
        return res.status(400).json({
          error: `Vehicle has ${vehicle.seats} seats but the itinerary allows up to ${itinerary.maxParticipants} participants.`,
        });
      }

      const updated = await prisma.itinerary.update({
        where: { id: itinerary.id },
        data: { vehicleId: vehicle.id, requiresVehicle: true },
      });
      return res.status(200).json({ data: updated });
    } catch (error) {
      logger.error('Assign vehicle error', { message: error.message });
      return res.status(500).json({ error: 'Internal server error.' });
    }
  }
}

export default VehicleController;
