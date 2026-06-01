import type { RepoSort } from '../types/github';

interface SortControlsProps {
  sort: RepoSort;
  onChange: (sort: RepoSort) => void;
  disabled?: boolean;
}

const SORT_OPTIONS: { value: RepoSort; label: string }[] = [
  { value: 'updated', label: 'Last updated' },
  { value: 'stars', label: 'Stars' },
  { value: 'name', label: 'Name' },
];

export function SortControls({ sort, onChange, disabled }: SortControlsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-slate-400">Sort by</span>
      {SORT_OPTIONS.map((option) => {
        const active = sort === option.value;
        return (
          <button
            key={option.value}
            type="button"
            disabled={disabled}
            onClick={() => onChange(option.value)}
            className={`min-h-9 rounded-lg px-3 text-sm transition ${
              active
                ? 'bg-sky-500 text-slate-950'
                : 'border border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-500'
            } disabled:cursor-not-allowed disabled:opacity-50`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
