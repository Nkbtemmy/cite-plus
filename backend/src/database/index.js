import admin from 'firebase-admin';
import dotenv from 'dotenv';
import logger from '../utils/logger.js';

dotenv.config();

let db;

export function initializeFirebase() {
  try {
    // If running with service account file
    if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
      admin.initializeApp({
        credential: admin.credential.applicationDefault(),
        databaseURL: process.env.DATABASE_URL
      });
    } else {
      // If running with env variables (Docker/Cloud)
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n')
        }),
        databaseURL: process.env.DATABASE_URL
      });
    }

    db = admin.firestore();
    logger.info('Firebase initialized successfully');
  } catch (error) {
    logger.error('Firebase initialization failed', { message: error.message });
    // Fallback: create a mock db for development
    logger.warn('Running without Firebase connection');
  }
}

export function getDb() {
  return db;
}

// Collection references
export const collections = {
  users: () => getDb()?.collection('Users'),
  itineraries: () => getDb()?.collection('Itineraries'),
  events: () => getDb()?.collection('Events'),
  sites: () => getDb()?.collection('Sites'),
  activities: () => getDb()?.collection('Activities'),
  subscriptions: () => getDb()?.collection('Subscriptions'),
  categories: () => getDb()?.collection('Categories'),
};

export default admin;