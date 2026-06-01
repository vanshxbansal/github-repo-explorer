import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import type { GitHubRepo } from '../types/github';
import { aggregateLanguages } from '../utils/languageStats';

const CHART_COLORS = [
  '#38bdf8',
  '#818cf8',
  '#34d399',
  '#fbbf24',
  '#f472b6',
  '#fb923c',
  '#a78bfa',
  '#4ade80',
  '#94a3b8',
];

interface LanguageChartProps {
  repos: GitHubRepo[];
  totalPublicRepos: number;
}

export function LanguageChart({ repos, totalPublicRepos }: LanguageChartProps) {
  const stats = aggregateLanguages(repos);

  if (stats.length === 0) {
    return null;
  }

  const loadedCount = repos.length;
  const subtitle =
    loadedCount < totalPublicRepos
      ? `Based on ${loadedCount} loaded repos (${totalPublicRepos} public total)`
      : `Based on ${loadedCount} public ${loadedCount === 1 ? 'repository' : 'repositories'}`;

  return (
    <section
      className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5"
      aria-label="Repository languages chart"
    >
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-white">Languages</h2>
        <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={stats}
              dataKey="count"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={85}
              paddingAngle={2}
            >
              {stats.map((entry, index) => (
                <Cell
                  key={entry.name}
                  fill={CHART_COLORS[index % CHART_COLORS.length]}
                  stroke="transparent"
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f172a',
                border: '1px solid #334155',
                borderRadius: '0.75rem',
                color: '#e2e8f0',
              }}
            />
            <Legend
              verticalAlign="bottom"
              formatter={(value: string) => (
                <span className="text-sm text-slate-300">{value}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
