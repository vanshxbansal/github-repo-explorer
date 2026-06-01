import { useState } from 'react';
import { fetchRepoDetails } from '../api/githubApi';
import type { GitHubRepo } from '../types/github';
import { formatDate, formatNumber } from '../utils/formatDate';

interface RepoItemProps {
  repo: GitHubRepo;
  owner: string;
}

export function RepoItem({ repo, owner }: RepoItemProps) {
  const [expanded, setExpanded] = useState(false);
  const [details, setDetails] = useState<GitHubRepo | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);

  const handleToggle = async () => {
    const nextExpanded = !expanded;
    setExpanded(nextExpanded);

    if (nextExpanded && !details && !loadingDetails) {
      setLoadingDetails(true);
      setDetailsError(null);
      try {
        const data = await fetchRepoDetails(owner, repo.name);
        setDetails(data);
      } catch {
        setDetailsError('Could not load repository details.');
      } finally {
        setLoadingDetails(false);
      }
    }
  };

  const displayDetails = details ?? repo;

  return (
    <article className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 transition hover:border-slate-700">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <a
            href={repo.htmlUrl}
            target="_blank"
            rel="noreferrer"
            className="text-lg font-semibold text-sky-400 hover:underline"
          >
            {repo.name}
          </a>
          {repo.description && (
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{repo.description}</p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-400">
            {repo.language && (
              <span className="rounded-full bg-slate-800 px-2 py-1 text-slate-200">
                {repo.language}
              </span>
            )}
            <span>{formatNumber(repo.stars)} stars</span>
            <span>Updated {formatDate(repo.updatedAt)}</span>
          </div>
        </div>
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => void handleToggle()}
          className="min-h-9 shrink-0 rounded-lg border border-slate-700 px-3 text-sm text-slate-200 hover:border-sky-500 hover:text-sky-300"
        >
          {expanded ? 'Hide details' : 'Show details'}
        </button>
      </div>

      {expanded && (
        <div className="mt-4 border-t border-slate-800 pt-4 text-sm text-slate-300">
          {loadingDetails && <p className="text-slate-400">Loading details…</p>}
          {detailsError && <p className="text-red-300">{detailsError}</p>}
          {!loadingDetails && !detailsError && (
            <dl className="grid gap-2 sm:grid-cols-2">
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">Open issues</dt>
                <dd>{formatNumber(displayDetails.openIssues ?? 0)}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">Default branch</dt>
                <dd>{displayDetails.defaultBranch ?? 'main'}</dd>
              </div>
            </dl>
          )}
        </div>
      )}
    </article>
  );
}
