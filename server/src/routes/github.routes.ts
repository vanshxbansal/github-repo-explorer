import { Router } from 'express';
import { getCacheBackend } from '../cache/index.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import {
  fetchRepoDetails,
  fetchUserWithRepos,
} from '../services/github.service.js';
import type { RepoSort } from '../types/github.types.js';

const router = Router();

const VALID_SORTS: RepoSort[] = ['stars', 'name', 'updated'];

function parseSort(value: unknown): RepoSort {
  if (typeof value === 'string' && VALID_SORTS.includes(value as RepoSort)) {
    return value as RepoSort;
  }
  return 'updated';
}

function parsePage(value: unknown): number {
  const page = Number(value ?? 1);
  if (!Number.isFinite(page) || page < 1) return 1;
  return Math.floor(page);
}

router.get(
  '/health',
  asyncHandler(async (_req, res) => {
    res.json({
      status: 'ok',
      cache: getCacheBackend(),
    });
  }),
);

function param(value: string | string[]): string {
  return Array.isArray(value) ? value[0] : value;
}

router.get(
  '/github/users/:username',
  asyncHandler(async (req, res) => {
    const sort = parseSort(req.query.sort);
    const reposPage = parsePage(req.query.reposPage);

    const result = await fetchUserWithRepos(param(req.params.username), reposPage, sort);

    res.setHeader('X-Cache', result.cached ? 'HIT' : 'MISS');
    res.json({
      data: result.payload,
      meta: {
        cached: result.cached,
        ...(result.cacheAgeSeconds !== undefined && {
          cacheAgeSeconds: result.cacheAgeSeconds,
        }),
      },
    });
  }),
);

router.get(
  '/github/repos/:owner/:repo',
  asyncHandler(async (req, res) => {
    const repo = await fetchRepoDetails(param(req.params.owner), param(req.params.repo));
    res.json({ data: repo });
  }),
);

export default router;