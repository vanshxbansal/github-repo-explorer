import { useEffect, useRef, useState } from 'react';
import { ErrorMessage } from './components/ErrorMessage';
import { LanguageChart } from './components/LanguageChart';
import { LoadMoreButton } from './components/LoadMoreButton';
import { LoadingSkeleton } from './components/LoadingSkeleton';
import { ProfileCard } from './components/ProfileCard';
import { RecentSearches } from './components/RecentSearches';
import { RepoList } from './components/RepoList';
import { SearchBar } from './components/SearchBar';
import { SortControls } from './components/SortControls';
import { useDebouncedValue } from './hooks/useDebouncedValue';
import { useGitHubUser } from './hooks/useGitHubUser';
import { useRecentSearches } from './hooks/useRecentSearches';
import { ApiClientError } from './types/github';
import {
  DEBOUNCE_MIN_LENGTH,
  isValidUsername,
  looksLikeUsername,
} from './utils/validateUsername';

const DEBOUNCE_MS = 450;

function App() {
  const [input, setInput] = useState('');
  const skipDebounceRef = useRef(false);
  const debouncedInput = useDebouncedValue(input, DEBOUNCE_MS);
  const { recent, addRecent, clearRecent } = useRecentSearches();
  const {
    profile,
    repos,
    pagination,
    loading,
    loadingMore,
    error,
    sort,
    username,
    hasSearched,
    search,
    setSort,
    loadMore,
  } = useGitHubUser();

  const isDebouncing =
    input.trim() !== debouncedInput.trim() &&
    input.trim().length >= DEBOUNCE_MIN_LENGTH &&
    looksLikeUsername(input);

  const runSearch = async (value: string, trackRecent: boolean) => {
    const trimmed = value.trim();
    if (!trimmed || !isValidUsername(trimmed)) return;

    setInput(trimmed);
    await search(trimmed, sort);
    if (trackRecent) {
      addRecent(trimmed);
    }
  };

  const handleSubmit = () => {
    skipDebounceRef.current = true;
    void runSearch(input, true);
  };

  const handleRecentSelect = (selected: string) => {
    skipDebounceRef.current = true;
    setInput(selected);
    void runSearch(selected, true);
  };

  useEffect(() => {
    if (skipDebounceRef.current) {
      skipDebounceRef.current = false;
      return;
    }

    const trimmed = debouncedInput.trim();
    if (trimmed.length < DEBOUNCE_MIN_LENGTH || !looksLikeUsername(trimmed)) {
      return;
    }

    if (!isValidUsername(trimmed)) {
      return;
    }

    if (trimmed.toLowerCase() === username.toLowerCase() && profile && !loading) {
      return;
    }

    void runSearch(trimmed, false);
  }, [debouncedInput]); // eslint-disable-line react-hooks/exhaustive-deps

  const apiError = error instanceof ApiClientError ? error : null;

  return (
    <div className="min-h-screen bg-slate-950">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:py-12">
        <header className="mb-8 space-y-3">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-sky-400">
            Studio Graphene Assessment
          </p>
          <h1 className="text-3xl font-bold text-white sm:text-4xl">GitHub Repo Explorer</h1>
          <p className="max-w-2xl text-slate-400">
            Search any public GitHub profile to view their bio, stats, and repositories. All GitHub
            requests are proxied through a Node.js backend with caching and rate-limit handling.
          </p>
        </header>

        <div className="space-y-6">
          <SearchBar
            value={input}
            onChange={setInput}
            onSubmit={handleSubmit}
            loading={loading}
            debouncing={isDebouncing}
          />

          <RecentSearches
            recent={recent}
            onSelect={handleRecentSelect}
            onClear={clearRecent}
          />

          {!hasSearched && !loading && (
            <div className="rounded-xl border border-dashed border-slate-700 px-4 py-12 text-center text-slate-400">
              Search a GitHub username to get started. Try{' '}
              <strong className="text-slate-200">octocat</strong> — results appear as you type.
            </div>
          )}

          {loading && <LoadingSkeleton />}

          {apiError && !loading && <ErrorMessage error={apiError} />}

          {profile && !loading && (
            <div className="space-y-6">
              <ProfileCard profile={profile} />

              <LanguageChart repos={repos} totalPublicRepos={profile.publicRepos} />

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-lg font-semibold text-white">Public repositories</h2>
                <SortControls sort={sort} onChange={setSort} disabled={loading || loadingMore} />
              </div>

              <RepoList repos={repos} owner={profile.login} />

              {pagination?.hasMore && (
                <LoadMoreButton onClick={() => void loadMore()} loading={loadingMore} />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
