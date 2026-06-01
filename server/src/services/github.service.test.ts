import { describe, expect, it } from 'vitest';
import { validateUsername } from '../services/github.service.js';
import { AppError } from '../errors/AppError.js';
import { MemoryCache } from '../cache/memory.cache.js';

describe('validateUsername', () => {
  it('accepts valid GitHub usernames', () => {
    expect(validateUsername('octocat')).toBe('octocat');
    expect(validateUsername('  torvalds  ')).toBe('torvalds');
  });

  it('rejects invalid usernames', () => {
    expect(() => validateUsername('')).toThrow(AppError);
    expect(() => validateUsername('bad user')).toThrow(AppError);
    expect(() => validateUsername('-invalid')).toThrow(AppError);
  });
});

describe('MemoryCache', () => {
  it('stores and retrieves values before TTL expiry', async () => {
    const cache = new MemoryCache();
    await cache.set('key', { ok: true }, 60);
    await expect(cache.get('key')).resolves.toEqual({ ok: true });
  });

  it('returns null after TTL expiry', async () => {
    const cache = new MemoryCache();
    await cache.set('key', 'value', 0);
    await new Promise((resolve) => setTimeout(resolve, 5));
    await expect(cache.get('key')).resolves.toBeNull();
  });
});
