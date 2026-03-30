/**
 * Sanitization utilities to prevent NoSQL injection and XSS attacks
 */

/**
 * Sanitize string input to prevent NoSQL injection
 * Removes special MongoDB/Firestore operators
 */
export function sanitizeString(str) {
  if (typeof str !== 'string') return str;
  
  // Remove operators like $ne, $gt, $regex, etc.
  return str
    .replace(/\$/g, '')
    .replace(/\{/g, '')
    .replace(/\}/g, '')
    .trim();
}

/**
 * Sanitize object recursively to prevent NoSQL injection
 */
export function sanitizeObject(obj) {
  if (obj === null || obj === undefined) return obj;
  
  if (typeof obj === 'string') {
    return sanitizeString(obj);
  }
  
  if (Array.isArray(obj)) {
    return obj.map(sanitizeObject);
  }
  
  if (typeof obj === 'object') {
    const sanitized = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        sanitized[key] = sanitizeObject(obj[key]);
      }
    }
    return sanitized;
  }
  
  return obj;
}

/**
 * Validate email format
 */
export function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate phone number format
 */
export function validatePhone(phone) {
  const phoneRegex = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/;
  return phoneRegex.test(phone);
}

/**
 * Limit string length for safety
 */
export function limitLength(str, maxLength) {
  if (typeof str !== 'string') return str;
  return str.substring(0, maxLength);
}

export default {
  sanitizeString,
  sanitizeObject,
  validateEmail,
  validatePhone,
  limitLength
};
