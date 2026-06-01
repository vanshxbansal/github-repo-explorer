import { describe, expect, it } from 'vitest';
import { aggregateLanguages } from './languageStats';
import {
  DEBOUNCE_MIN_LENGTH,
  isValidUsername,
  looksLikeUsername,
} from './validateUsername';

describe('aggregateLanguages', () => {
  it('counts languages from repos', () => {
    const stats = aggregateLanguages([
      { id: 1, name: 'a', description: null, language: 'TypeScript', stars: 1, updatedAt: '', htmlUrl: '' },
      { id: 2, name: 'b', description: null, language: 'TypeScript', stars: 1, updatedAt: '', htmlUrl: '' },
      { id: 3, name: 'c', description: null, language: 'Go', stars: 1, updatedAt: '', htmlUrl: '' },
      { id: 4, name: 'd', description: null, language: null, stars: 1, updatedAt: '', htmlUrl: '' },
    ]);

    expect(stats).toEqual([
      { name: 'TypeScript', count: 2 },
      { name: 'Go', count: 1 },
      { name: 'Unknown', count: 1 },
    ]);
  });
});

describe('validateUsername', () => {
  it('accepts valid usernames', () => {
    expect(isValidUsername('octocat')).toBe(true);
    expect(isValidUsername('user-name')).toBe(true);
  });

  it('rejects invalid usernames', () => {
    expect(isValidUsername('-bad')).toBe(false);
    expect(isValidUsername('')).toBe(false);
  });

  it('allows partial input while typing', () => {
    expect(looksLikeUsername('oct')).toBe(true);
    expect(looksLikeUsername('o')).toBe(true);
    expect(DEBOUNCE_MIN_LENGTH).toBe(3);
  });
});
