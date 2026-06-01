import type { GitHubRepo } from '../types/github';

export interface LanguageStat {
  name: string;
  count: number;
}

export function aggregateLanguages(repos: GitHubRepo[]): LanguageStat[] {
  const counts = new Map<string, number>();

  for (const repo of repos) {
    const language = repo.language ?? 'Unknown';
    counts.set(language, (counts.get(language) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}
