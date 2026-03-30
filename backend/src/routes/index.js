import express from 'express';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from '../config/swagger.js';
import userRoutes from './userRoutes.js';
import itineraryRoutes from './itinerary.js';
import activityRoutes from './activity.js';

const router = express.Router();

// Health check
router.get('/', (_req, res) => {
    res.status(200).json({
        status: 'ok',
        message: 'Welcome to CitePlus API v2',
        version: '2.0.0',
        docs: '/api/docs',
    });
});

// API Documentation - accessible at /api/docs
router.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customCss: `
    .swagger-ui .topbar { display: none }
    .swagger-ui .info .title { color: #12a6a6 }
  `,
    customSiteTitle: 'CitePlus API Documentation',
    swaggerOptions: {
        persistAuthorization: true,
    },
}));

// API routes
router.use('/api/v1/user', userRoutes);
router.use('/api/v1', itineraryRoutes);
router.use('/api/v1', activityRoutes);

export default router;
