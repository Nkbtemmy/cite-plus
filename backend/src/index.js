import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import prisma from './database/prisma.js';
import router from './routes/index.js';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';
import logger from './utils/logger.js';

dotenv.config();

const app = express();

// Trust the first hop (nginx in docker-compose) so X-Forwarded-For yields the
// real client IP and express-rate-limit can key off it without throwing
// ERR_ERL_UNEXPECTED_X_FORWARDED_FOR. "1" = one proxy in front (nginx).
app.set('trust proxy', 1);

// Security middleware
app.use(helmet());

// CORS - allow multiple frontend origins
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost')
  .split(',')
  .map(o => o.trim());

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (server-to-server, mobile apps)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
      return callback(null, true);
    }
    return callback(null, true); // Allow all in development; restrict in production
  },
  credentials: true,
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
});
app.use('/api/', limiter);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'Too many auth attempts, please try again later.' },
});
app.use('/api/v1/user/login', authLimiter);
app.use('/api/v1/user/signup', authLimiter);

// Body parsing & compression
app.use(compression());
// Allow larger bodies so itineraries can carry base64-encoded gallery images
// (cover + up to ~10 gallery photos, each ≤5 MB → ~66 MB after base64 overhead).
app.use(express.json({ limit: '80mb' }));
app.use(express.urlencoded({ extended: true, limit: '80mb' }));

// Logging
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Routes
app.use(router);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    // Verify database connection
    await prisma.$connect();
    logger.info('PostgreSQL database connected via Prisma');

    app.listen(PORT, () => {
      logger.info(`CitePlus Rwanda Tourism API running on port ${PORT}`);
      logger.info(`API Docs: http://localhost:${PORT}/api/docs`);
    });
  } catch (error) {
    logger.error('Failed to start server', { message: error.message });
    process.exit(1);
  }
}

startServer();

export default app;
