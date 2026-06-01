import type { GitHubRepo } from '../types/github';
import { RepoItem } from './RepoItem';

interface RepoListProps {
  repos: GitHubRepo[];
  owner: string;
}

export function RepoList({ repos, owner }: RepoListProps) {
  if (repos.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-700 px-4 py-10 text-center text-slate-400">
        This user has no public repositories to show.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {repos.map((repo) => (
        <RepoItem key={repo.id} repo={repo} owner={owner} />
      ))}
    </div>
  );
}
