import dotenv from 'dotenv';

dotenv.config();

const required = ['JWT_SECRET', 'DB_NAME', 'DB_USER'];

const missing = required.filter((key) => !process.env[key]);
if (missing.length > 0) {
  // Fail fast: a server without these cannot work safely.
  console.error(
    `[config] Missing required environment variables: ${missing.join(', ')}.\n` +
      'Copy backend/.env.example to backend/.env and set the values.'
  );
  process.exit(1);
}

if (process.env.JWT_SECRET.length < 32) {
  console.error('[config] JWT_SECRET must be at least 32 characters long.');
  process.exit(1);
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 5000),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  jwtRememberExpiresIn: process.env.JWT_REMEMBER_EXPIRES_IN || '30d',
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME,
  },
};
