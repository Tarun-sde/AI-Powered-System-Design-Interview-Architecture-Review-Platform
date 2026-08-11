import { registerAs } from '@nestjs/config';

export default registerAs('env', () => ({
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 3000),
  databaseUrl: process.env.DATABASE_URL!,
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
  // Render free tier uses 8-hour dynos; refresh tokens live 30 days so an
  // idle session survives dyno restarts. Secrets must be set in the dashboard.
  jwtSecret: process.env.JWT_SECRET ?? 'dev-secret-change-me',
  accessTtl: process.env.ACCESS_TTL ?? '15m',
  refreshTtlDays: Number(process.env.REFRESH_TTL_DAYS ?? 30),
  cookieSecure: process.env.COOKIE_SECURE === 'true',
}));
