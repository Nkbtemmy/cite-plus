import express from 'express';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from '../config/swagger.js';
import userRoutes from './userRoutes.js';
import itineraryRoutes from './itinerary.js';
import bookingRoutes from './booking.js';
import adminRoutes from './admin.js';
import plannerApplicationRoutes from './plannerApplication.js';
import safetyRoutes from './safety.js';
import vehicleRoutes from './vehicle.js';
import marketplaceRoutes from './marketplace.js';

const router = express.Router();

// Health check
router.get('/', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'Welcome to CitePlus Rwanda Tourism API v2',
    version: '2.0.0',
    docs: '/api/docs',
    platform: 'Image Rwanda - Visit Rwanda',
  });
});

// API Documentation
router.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'CitePlus Rwanda API Documentation',
  swaggerOptions: { persistAuthorization: true },
}));

// API routes
router.use('/api/v1/user', userRoutes);
router.use('/api/v1', itineraryRoutes);
router.use('/api/v1', bookingRoutes);
router.use('/api/v1', adminRoutes);
router.use('/api/v1', plannerApplicationRoutes);
router.use('/api/v1', safetyRoutes);
router.use('/api/v1', vehicleRoutes);
router.use('/api/v1', marketplaceRoutes);

export default router;
