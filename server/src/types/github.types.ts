import type { ErrorCode } from '../errors/AppError.js';
import { AppError } from '../errors/AppError.js';

export type RepoSort = 'stars' | 'name' | 'updated';

export interface GitHubProfile {
  login: string;
  name: string | null;
  avatarUrl: string;
  bio: string | null;
  followers: number;
  following: number;
  publicRepos: number;
  htmlUrl: string;
}

export interface GitHubRepo {
  id: number;
  name: string;
  description: string | null;
  language: string | null;
  stars: number;
  updatedAt: string;
  htmlUrl: string;
  openIssues?: number;
  defaultBranch?: string;
}

export interface PaginationMeta {
  page: number;
  perPage: number;
  hasMore: boolean;
}

export interface UserWithReposResponse {
  profile: GitHubProfile;
  repos: GitHubRepo[];
  pagination: PaginationMeta;
}

export interface CachedPayload<T> {
  data: T;
  cachedAt: number;
}

export interface ApiSuccessResponse<T> {
  data: T;
  meta: {
    cached: boolean;
    cacheAgeSeconds?: number;
  };
}

export interface ApiErrorResponse {
  error: {
    code: ErrorCode;
    message: string;
    retryAfter?: number;
  };
}

export interface GitHubApiUser {
  login: string;
  name: string | null;
  avatar_url: string;
  bio: string | null;
  followers: number;
  following: number;
  public_repos: number;
  html_url: string;
}

export interface GitHubApiRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  updated_at: string;
  html_url: string;
  open_issues_count?: number;
  default_branch?: string;
}

export interface GitHubApiRepoDetail extends GitHubApiRepo {
  open_issues_count: number;
  default_branch: string;
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}
