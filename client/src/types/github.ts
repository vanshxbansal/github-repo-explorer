export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'USER_NOT_FOUND'
  | 'GITHUB_RATE_LIMIT'
  | 'RATE_LIMIT_EXCEEDED'
  | 'UPSTREAM_ERROR'
  | 'INTERNAL_ERROR';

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

export interface UserWithReposData {
  profile: GitHubProfile;
  repos: GitHubRepo[];
  pagination: PaginationMeta;
}

export interface ApiMeta {
  cached: boolean;
  cacheAgeSeconds?: number;
}

export interface ApiErrorBody {
  code: ErrorCode;
  message: string;
  retryAfter?: number;
}

export class ApiClientError extends Error {
  constructor(
    public readonly code: ErrorCode,
    message: string,
    public readonly retryAfter?: number,
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}
