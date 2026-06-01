import type {
  ApiErrorBody,
  GitHubRepo,
  RepoSort,
  UserWithReposData,
} from '../types/github';
import { ApiClientError } from '../types/github';

const API_BASE =
  import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? 'http://localhost:3001' : '');

async function parseErrorResponse(response: Response): Promise<never> {
  let body: { error?: ApiErrorBody } = {};
  try {
    body = (await response.json()) as { error?: ApiErrorBody };
  } catch {
    // ignore parse failure
  }

  const code = body.error?.code ?? 'UPSTREAM_ERROR';
  const message =
    body.error?.message ?? `Request failed with status ${response.status}`;

  throw new ApiClientError(code, message, body.error?.retryAfter);
}

export async function fetchUser(
  username: string,
  options: { reposPage?: number; sort?: RepoSort; signal?: AbortSignal } = {},
): Promise<{ data: UserWithReposData; cached: boolean }> {
  const params = new URLSearchParams();
  params.set('reposPage', String(options.reposPage ?? 1));
  params.set('sort', options.sort ?? 'updated');

  const response = await fetch(
    `${API_BASE}/api/github/users/${encodeURIComponent(username)}?${params}`,
    { signal: options.signal },
  );

  if (!response.ok) {
    await parseErrorResponse(response);
  }

  const json = (await response.json()) as {
    data: UserWithReposData;
    meta: { cached: boolean };
  };

  return { data: json.data, cached: json.meta.cached };
}

export async function fetchRepoDetails(
  owner: string,
  repo: string,
  signal?: AbortSignal,
): Promise<GitHubRepo> {
  const response = await fetch(
    `${API_BASE}/api/github/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
    { signal },
  );

  if (!response.ok) {
    await parseErrorResponse(response);
  }

  const json = (await response.json()) as { data: GitHubRepo };
  return json.data;
}
