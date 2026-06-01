import { env } from '../config/env.js';
import { getCache } from '../cache/index.js';
import { AppError } from '../errors/AppError.js';
import type {
  CachedPayload,
  GitHubApiRepo,
  GitHubApiRepoDetail,
  GitHubApiUser,
  GitHubProfile,
  GitHubRepo,
  RepoSort,
  UserWithReposResponse,
} from '../types/github.types.js';

const GITHUB_API_BASE = 'https://api.github.com';
const USERNAME_REGEX = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;
const PER_PAGE = 30;

export function validateUsername(username: string): string {
  const trimmed = username.trim();
  if (!trimmed || !USERNAME_REGEX.test(trimmed)) {
    throw new AppError(
      'VALIDATION_ERROR',
      'Invalid GitHub username format',
      400,
    );
  }
  return trimmed;
}

function githubHeaders(): HeadersInit {
  const headers: HeadersInit = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'GitHub-Explorer-Studio-Graphene',
  };

  if (env.githubToken) {
    headers.Authorization = `Bearer ${env.githubToken}`;
  }

  return headers;
}

function parseRetryAfter(resetHeader: string | null): number | undefined {
  if (!resetHeader) return undefined;
  const resetAt = Number(resetHeader) * 1000;
  if (!Number.isFinite(resetAt)) return undefined;
  return Math.max(0, Math.ceil((resetAt - Date.now()) / 1000));
}

async function handleGitHubResponse(response: Response): Promise<void> {
  if (response.ok) return;

  const remaining = response.headers.get('X-RateLimit-Remaining');
  const reset = response.headers.get('X-RateLimit-Reset');

  if (response.status === 404) {
    throw new AppError('USER_NOT_FOUND', 'GitHub user not found', 404);
  }

  if (
    response.status === 403 ||
    response.status === 429 ||
    remaining === '0'
  ) {
    throw new AppError(
      'GITHUB_RATE_LIMIT',
      'GitHub API rate limit exceeded. Please try again later.',
      429,
      parseRetryAfter(reset),
    );
  }

  throw new AppError(
    'UPSTREAM_ERROR',
    'Failed to fetch data from GitHub',
    502,
  );
}

async function fetchFromGitHub<T>(url: string): Promise<T> {
  try {
    const response = await fetch(url, { headers: githubHeaders() });
    await handleGitHubResponse(response);
    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError(
      'UPSTREAM_ERROR',
      'Unable to reach GitHub. Check your network connection.',
      502,
    );
  }
}

export function mapGitHubUser(user: GitHubApiUser): GitHubProfile {
  return {
    login: user.login,
    name: user.name,
    avatarUrl: user.avatar_url,
    bio: user.bio,
    followers: user.followers,
    following: user.following,
    publicRepos: user.public_repos,
    htmlUrl: user.html_url,
  };
}

export function mapGitHubRepo(repo: GitHubApiRepo): GitHubRepo {
  return {
    id: repo.id,
    name: repo.name,
    description: repo.description,
    language: repo.language,
    stars: repo.stargazers_count,
    updatedAt: repo.updated_at,
    htmlUrl: repo.html_url,
    openIssues: repo.open_issues_count,
    defaultBranch: repo.default_branch,
  };
}

function sortRepos(repos: GitHubRepo[], sort: RepoSort): GitHubRepo[] {
  const sorted = [...repos];

  switch (sort) {
    case 'stars':
      return sorted.sort((a, b) => b.stars - a.stars);
    case 'name':
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case 'updated':
      return sorted.sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      );
    default:
      return sorted;
  }
}

function getReposSortParam(sort: RepoSort): string {
  if (sort === 'name') return 'full_name';
  if (sort === 'updated') return 'updated';
  return 'updated';
}

function buildUserCacheKey(username: string, page: number, sort: RepoSort): string {
  return `github:user:${username.toLowerCase()}:p${page}:sort:${sort}`;
}

export interface FetchUserResult {
  payload: UserWithReposResponse;
  cached: boolean;
  cacheAgeSeconds?: number;
}

export async function fetchUserWithRepos(
  username: string,
  reposPage: number,
  sort: RepoSort,
): Promise<FetchUserResult> {
  const validUsername = validateUsername(username);
  const page = Math.max(1, reposPage);
  const cache = getCache();
  const cacheKey = buildUserCacheKey(validUsername, page, sort);

  const cached = await cache.get<CachedPayload<UserWithReposResponse>>(cacheKey);
  if (cached) {
    const cacheAgeSeconds = Math.floor((Date.now() - cached.cachedAt) / 1000);
    return {
      payload: cached.data,
      cached: true,
      cacheAgeSeconds,
    };
  }

  const sortParam = getReposSortParam(sort);
  const [userData, reposData] = await Promise.all([
    fetchFromGitHub<GitHubApiUser>(`${GITHUB_API_BASE}/users/${validUsername}`),
    fetchFromGitHub<GitHubApiRepo[]>(
      `${GITHUB_API_BASE}/users/${validUsername}/repos?per_page=${PER_PAGE}&page=${page}&sort=${sortParam}&direction=desc`,
    ),
  ]);

  const profile = mapGitHubUser(userData);
  const repos = sortRepos(reposData.map(mapGitHubRepo), sort);

  const payload: UserWithReposResponse = {
    profile,
    repos,
    pagination: {
      page,
      perPage: PER_PAGE,
      hasMore: reposData.length === PER_PAGE,
    },
  };

  await cache.set<CachedPayload<UserWithReposResponse>>(
    cacheKey,
    { data: payload, cachedAt: Date.now() },
    env.cacheTtlSeconds,
  );

  return { payload, cached: false };
}

export async function fetchRepoDetails(
  owner: string,
  repo: string,
): Promise<GitHubRepo> {
  const validOwner = validateUsername(owner);
  const validRepo = repo.trim();
  if (!validRepo || !/^[a-zA-Z0-9._-]+$/.test(validRepo)) {
    throw new AppError('VALIDATION_ERROR', 'Invalid repository name', 400);
  }

  const cache = getCache();
  const cacheKey = `github:repo:${validOwner.toLowerCase()}:${validRepo.toLowerCase()}`;

  const cached = await cache.get<CachedPayload<GitHubRepo>>(cacheKey);
  if (cached) {
    return cached.data;
  }

  const repoData = await fetchFromGitHub<GitHubApiRepoDetail>(
    `${GITHUB_API_BASE}/repos/${validOwner}/${validRepo}`,
  );

  const mapped = mapGitHubRepo(repoData);
  await cache.set<CachedPayload<GitHubRepo>>(
    cacheKey,
    { data: mapped, cachedAt: Date.now() },
    env.cacheTtlSeconds,
  );

  return mapped;
}
