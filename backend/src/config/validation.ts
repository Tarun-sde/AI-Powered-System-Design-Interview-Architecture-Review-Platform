/**
 * ConfigModule calls this with the raw process.env, not the namespaced output
 * of load() — so these are the env var names, not the config keys.
 * Fails at boot rather than 500ing on the first request.
 */
export const validate = (config: Record<string, unknown>) => {
  if (!config.DATABASE_URL) throw new Error('DATABASE_URL is required');
  const secret = config.JWT_SECRET;
  if (!secret || secret === 'dev-secret-change-me') {
    throw new Error('JWT_SECRET is required and must not be the dev default');
  }
  return config;
};
