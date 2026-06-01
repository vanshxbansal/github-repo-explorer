interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  loading?: boolean;
  debouncing?: boolean;
}

export function SearchBar({
  value,
  onChange,
  onSubmit,
  loading,
  debouncing,
}: SearchBarProps) {
  const statusLabel = loading ? 'Searching…' : debouncing ? 'Waiting…' : 'Search';

  return (
    <form
      className="flex w-full flex-col gap-3 sm:flex-row"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <label htmlFor="github-username" className="sr-only">
        GitHub username
      </label>
      <input
        id="github-username"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search as you type (e.g. octocat)"
        aria-label="GitHub username"
        aria-describedby="search-hint"
        className="min-h-11 flex-1 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
      />
      <p id="search-hint" className="sr-only">
        Results update automatically as you type
      </p>
      <button
        type="submit"
        disabled={loading || debouncing || !value.trim()}
        className="min-h-11 rounded-xl bg-sky-500 px-5 py-2 font-medium text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {statusLabel}
      </button>
    </form>
  );
}
