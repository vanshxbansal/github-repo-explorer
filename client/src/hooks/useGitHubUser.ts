import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchUser } from '../api/githubApi';
import { ApiClientError } from '../types/github';
import type {
  GitHubProfile,
  GitHubRepo,
  PaginationMeta,
  RepoSort,
} from '../types/github';

interface UseGitHubUserState {
  profile: GitHubProfile | null;
  repos: GitHubRepo[];
  pagination: PaginationMeta | null;
  loading: boolean;
  loadingMore: boolean;
  error: ApiClientError | null;
  sort: RepoSort;
  username: string;
  hasSearched: boolean;
}

export function useGitHubUser() {
  const [state, setState] = useState<UseGitHubUserState>({
    profile: null,
    repos: [],
    pagination: null,
    loading: false,
    loadingMore: false,
    error: null,
    sort: 'updated',
    username: '',
    hasSearched: false,
  });

  const abortRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);

  const cancelInFlight = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
  }, []);

  useEffect(() => () => cancelInFlight(), [cancelInFlight]);

  const search = useCallback(
    async (username: string, sort: RepoSort = state.sort) => {
      const trimmed = username.trim();
      if (!trimmed) return;

      cancelInFlight();
      const controller = new AbortController();
      abortRef.current = controller;
      const requestId = ++requestIdRef.current;

      setState((prev) => ({
        ...prev,
        loading: true,
        loadingMore: false,
        error: null,
        username: trimmed,
        sort,
        hasSearched: true,
        profile: null,
        repos: [],
        pagination: null,
      }));

      try {
        const result = await fetchUser(trimmed, {
          reposPage: 1,
          sort,
          signal: controller.signal,
        });

        if (requestId !== requestIdRef.current) return;

        setState((prev) => ({
          ...prev,
          loading: false,
          profile: result.data.profile,
          repos: result.data.repos,
          pagination: result.data.pagination,
        }));
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (requestId !== requestIdRef.current) return;

        setState((prev) => ({
          ...prev,
          loading: false,
          error:
            err instanceof ApiClientError
              ? err
              : new ApiClientError('UPSTREAM_ERROR', 'Unexpected error occurred'),
        }));
      }
    },
    [cancelInFlight, state.sort],
  );

  const setSort = useCallback(
    (sort: RepoSort) => {
      if (!state.username) {
        setState((prev) => ({ ...prev, sort }));
        return;
      }
      void search(state.username, sort);
    },
    [search, state.username],
  );

  const loadMore = useCallback(async () => {
    if (!state.username || !state.pagination?.hasMore || state.loadingMore) {
      return;
    }

    const nextPage = state.pagination.page + 1;
    const controller = new AbortController();
    abortRef.current = controller;
    const requestId = ++requestIdRef.current;

    setState((prev) => ({ ...prev, loadingMore: true, error: null }));

    try {
      const result = await fetchUser(state.username, {
        reposPage: nextPage,
        sort: state.sort,
        signal: controller.signal,
      });

      if (requestId !== requestIdRef.current) return;

      setState((prev) => ({
        ...prev,
        loadingMore: false,
        repos: [...prev.repos, ...result.data.repos],
        pagination: result.data.pagination,
      }));
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      if (requestId !== requestIdRef.current) return;

      setState((prev) => ({
        ...prev,
        loadingMore: false,
        error:
          err instanceof ApiClientError
            ? err
            : new ApiClientError('UPSTREAM_ERROR', 'Unexpected error occurred'),
      }));
    }
  }, [state.loadingMore, state.pagination, state.sort, state.username]);

  return {
    ...state,
    search,
    setSort,
    loadMore,
  };
}
