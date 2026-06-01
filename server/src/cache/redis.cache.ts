import { Redis } from '@upstash/redis';
import type { CacheAdapter } from './cache.interface.js';

export class RedisCache implements CacheAdapter {
  private client: Redis;

  constructor() {
    this.client = Redis.fromEnv();
  }

  async ping(): Promise<string> {
    const result = await this.client.ping();
    return String(result);
  }

  async get<T>(key: string): Promise<T | null> {
    const value = await this.client.get<T>(key);
    return value ?? null;
  }

  async set<T>(key: string, value: T, ttlSeconds: number): Promise<void> {
    await this.client.set(key, value, { ex: ttlSeconds });
  }

  async delete(key: string): Promise<void> {
    await this.client.del(key);
  }
}
