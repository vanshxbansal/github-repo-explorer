import type { ApiClientError } from '../types/github';
import { formatRetryAfter } from '../utils/formatDate';

interface ErrorMessageProps {
  error: ApiClientError;
}

const ERROR_COPY: Record<
  ApiClientError['code'],
  (error: ApiClientError) => string
> = {
  USER_NOT_FOUND: () => 'That GitHub user does not exist. Check the username and try again.',
  GITHUB_RATE_LIMIT: (error) =>
    error.retryAfter
      ? `GitHub rate limit reached. Try again in about ${formatRetryAfter(error.retryAfter)}.`
      : 'GitHub rate limit reached. Please wait a moment and try again.',
  RATE_LIMIT_EXCEEDED: (error) =>
    error.retryAfter
      ? `Too many searches. Try again in about ${formatRetryAfter(error.retryAfter)}.`
      : 'Too many searches. Please wait before trying again.',
  VALIDATION_ERROR: (error) => error.message,
  UPSTREAM_ERROR: () =>
    'Unable to reach the server or GitHub. Check your connection and try again.',
  INTERNAL_ERROR: () => 'Something went wrong on our end. Please try again later.',
};

export function ErrorMessage({ error }: ErrorMessageProps) {
  const message = ERROR_COPY[error.code]?.(error) ?? error.message;

  return (
    <div
      role="alert"
      aria-live="polite"
      className="rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-200"
    >
      <p className="font-medium text-red-100">Search failed</p>
      <p className="mt-1">{message}</p>
    </div>
  );
}
