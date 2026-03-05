try { process.loadEnvFile(); } catch (_) {}

const ENV = process.env.ENV || process.env.NODE_ENV || 'development';

export const env = {
  ENV,
  PORT: process.env.PORT || 3000,
  DATABASE_URL: process.env.DATABASE_URL || '',
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '1d',
};