const USERNAME_REGEX = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;

/** Full username validation (matches server rules). */
export function isValidUsername(username: string): boolean {
  return USERNAME_REGEX.test(username.trim());
}

/** While typing — allow partial usernames (letters, numbers, hyphens only). */
export function looksLikeUsername(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 39) return false;
  return /^[a-zA-Z0-9-]+$/.test(trimmed);
}

export const DEBOUNCE_MIN_LENGTH = 3;
