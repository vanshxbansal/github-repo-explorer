function parseNumber(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export const env = {
  port: parseNumber(process.env.PORT, 3001),
  githubToken: process.env.GITHUB_TOKEN ?? '',
  clientUrl: process.env.CLIENT_URL ?? 'http://localhost:5173',
  cacheTtlSeconds: parseNumber(process.env.CACHE_TTL_SECONDS, 60),
  rateLimitWindowMs: parseNumber(process.env.RATE_LIMIT_WINDOW_MS, 900_000),
  rateLimitMax: parseNumber(process.env.RATE_LIMIT_MAX, 60),
  nodeEnv: process.env.NODE_ENV ?? 'development',
};

if (env.nodeEnv === 'production' && !env.githubToken) {
  console.warn('Warning: GITHUB_TOKEN is not set in production. Rate limits will be lower.');
}
