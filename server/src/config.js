/* Environment, read once. See .env.example for what each value is. */
const env = process.env

export const config = {
  port: Number(env.PORT) || 4000,
  mongoUri: env.MONGODB_URI || 'mongodb://127.0.0.1:27017/bkt_tyres',
  jwtSecret: env.JWT_SECRET || '',
  jwtExpiresIn: '12h',
  corsOrigins: (env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  cloudinary: {
    cloudName: env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: env.CLOUDINARY_API_KEY || '',
    apiSecret: env.CLOUDINARY_API_SECRET || '',
    folder: env.CLOUDINARY_FOLDER || 'bkt',
  },
  isProd: env.NODE_ENV === 'production',
}

export function assertConfig() {
  if (!config.jwtSecret || config.jwtSecret === 'change-me' || config.jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must be set to a random string of at least 32 characters (see server/.env.example).')
  }
}
