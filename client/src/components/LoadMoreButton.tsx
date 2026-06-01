interface LoadMoreButtonProps {
  onClick: () => void;
  loading?: boolean;
}

export function LoadMoreButton({ onClick, loading }: LoadMoreButtonProps) {
  return (
    <div className="flex justify-center pt-2">
      <button
        type="button"
        onClick={onClick}
        disabled={loading}
        className="min-h-11 rounded-xl border border-slate-700 bg-slate-900 px-6 py-2 text-sm font-medium text-slate-100 transition hover:border-sky-500 hover:text-sky-300 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? 'Loading more…' : 'Load more repositories'}
      </button>
    </div>
  );
}
