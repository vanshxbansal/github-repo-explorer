import type { CacheAdapter } from './cache.interface.js';
import { MemoryCache } from './memory.cache.js';
import { RedisCache } from './redis.cache.js';

export type CacheBackend = 'redis' | 'memory';

let cacheInstance: CacheAdapter | null = null;
let cacheBackend: CacheBackend = 'memory';

function hasUpstashEnv(): boolean {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL?.trim() &&
      process.env.UPSTASH_REDIS_REST_TOKEN?.trim(),
  );
}

/**
 * Call once at server startup. Probes Upstash when env vars are set;
 * falls back to in-memory if Redis is unreachable.
 */
export async function initCache(): Promise<CacheBackend> {
  if (cacheInstance) return cacheBackend;

  if (hasUpstashEnv()) {
    try {
      const redis = new RedisCache();
      await redis.ping();
      cacheInstance = redis;
      cacheBackend = 'redis';
      console.log('Cache: Upstash Redis connected');
      return 'redis';
    } catch (error) {
      console.warn(
        'Cache: Upstash Redis unavailable, using in-memory fallback.',
        error instanceof Error ? error.message : error,
      );
    }
  } else {
    console.log('Cache: in-memory (set UPSTASH_REDIS_REST_URL + TOKEN for Redis)');
  }

  cacheInstance = new MemoryCache();
  cacheBackend = 'memory';
  return 'memory';
}

export function getCacheBackend(): CacheBackend {
  return cacheBackend;
}

export function getCache(): CacheAdapter {
  if (!cacheInstance) {
    cacheInstance = hasUpstashEnv() ? new RedisCache() : new MemoryCache();
    cacheBackend = hasUpstashEnv() ? 'redis' : 'memory';
  }
  return cacheInstance;
}

export function resetCacheForTests(): void {
  cacheInstance = null;
  cacheBackend = 'memory';
}
