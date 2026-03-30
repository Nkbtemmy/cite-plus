import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET_KEY || 'citeplus-dev-secret';
const JWT_EXPIRES = process.env.JWT_EXPIRES_IN || '24h';

export const signToken = (payload, expiresIn = JWT_EXPIRES) => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn });
};

export const verifyToken = (token) => {
  return jwt.verify(token, JWT_SECRET);
};

export const decodeToken = (token) => {
  return jwt.verify(token, JWT_SECRET);
};
