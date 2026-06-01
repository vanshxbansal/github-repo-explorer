export function LoadingSkeleton() {
  return (
    <div aria-live="polite" aria-busy="true" className="animate-pulse space-y-6">
      <div className="flex items-center gap-4">
        <div className="h-20 w-20 rounded-full bg-slate-800" />
        <div className="flex-1 space-y-3">
          <div className="h-5 w-40 rounded bg-slate-800" />
          <div className="h-4 w-64 rounded bg-slate-800" />
          <div className="h-4 w-48 rounded bg-slate-800" />
        </div>
      </div>
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="rounded-xl border border-slate-800 p-4">
            <div className="h-4 w-1/3 rounded bg-slate-800" />
            <div className="mt-3 h-3 w-2/3 rounded bg-slate-800" />
            <div className="mt-2 h-3 w-1/4 rounded bg-slate-800" />
          </div>
        ))}
      </div>
    </div>
  );
}
