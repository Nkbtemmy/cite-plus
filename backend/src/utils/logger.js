/**
 * Logger configuration using console with structured logging
 * For production, integrate with services like Sentry, Datadog, or CloudWatch
 */

const LOG_LEVELS = {
  ERROR: 0,
  WARN: 1,
  INFO: 2,
  DEBUG: 3
};

const getCurrentLevel = () => {
  const env = process.env.NODE_ENV || 'development';
  const logLevel = process.env.LOG_LEVEL || (env === 'production' ? 'INFO' : 'DEBUG');
  return LOG_LEVELS[logLevel] || LOG_LEVELS.INFO;
};

const formatLog = (level, message, data) => {
  const timestamp = new Date().toISOString();
  const meta = data ? ` | ${JSON.stringify(data)}` : '';
  return `[${timestamp}] [${level}] ${message}${meta}`;
};

export const logger = {
  error: (message, data) => {
    if (getCurrentLevel() >= LOG_LEVELS.ERROR) {
      console.error(formatLog('ERROR', message, data));
    }
  },

  warn: (message, data) => {
    if (getCurrentLevel() >= LOG_LEVELS.WARN) {
      console.warn(formatLog('WARN', message, data));
    }
  },

  info: (message, data) => {
    if (getCurrentLevel() >= LOG_LEVELS.INFO) {
      console.info(formatLog('INFO', message, data));
    }
  },

  debug: (message, data) => {
    if (getCurrentLevel() >= LOG_LEVELS.DEBUG) {
      console.debug(formatLog('DEBUG', message, data));
    }
  }
};

export default logger;
