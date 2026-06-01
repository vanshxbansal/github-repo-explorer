interface RecentSearchesProps {
  recent: string[];
  onSelect: (username: string) => void;
  onClear: () => void;
}

export function RecentSearches({ recent, onSelect, onClear }: RecentSearchesProps) {
  if (recent.length === 0) return null;

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/40 p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-sm font-medium text-slate-300">Recent searches</h2>
        <button
          type="button"
          onClick={onClear}
          className="text-xs text-slate-500 hover:text-slate-300"
        >
          Clear
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {recent.map((username) => (
          <button
            key={username}
            type="button"
            onClick={() => onSelect(username)}
            className="rounded-full border border-slate-700 px-3 py-1 text-sm text-slate-200 transition hover:border-sky-500 hover:text-sky-300"
          >
            @{username}
          </button>
        ))}
      </div>
    </section>
  );
}
