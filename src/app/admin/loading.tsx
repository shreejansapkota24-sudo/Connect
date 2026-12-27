export default function AdminLoading() {
  return (
    <div className="min-h-screen bg-slate-50 lg:flex" aria-busy="true" aria-label="Loading admin page">
      {/* Desktop sidebar placeholder */}
      <aside className="hidden border-r border-slate-200 bg-white lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:p-4">
        <div className="h-9 w-32 animate-pulse rounded-xl bg-slate-200" />
        <div className="mt-8 space-y-2.5">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="h-9 w-full animate-pulse rounded-xl bg-slate-100" />
          ))}
        </div>
      </aside>

      {/* Main skeleton */}
      <div className="min-w-0 flex-1">
        <div className="border-b border-slate-200 bg-white px-6 py-5 sm:px-8">
          <div className="h-7 w-48 animate-pulse rounded-lg bg-slate-200" />
          <div className="mt-2 h-4 w-72 max-w-full animate-pulse rounded bg-slate-100" />
        </div>
        <div className="space-y-6 p-6 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 animate-pulse rounded-3xl border border-slate-200 bg-white p-5">
                <div className="h-3 w-24 rounded bg-slate-200" />
                <div className="mt-3 h-8 w-16 rounded bg-slate-200" />
              </div>
            ))}
          </div>
          <div className="h-72 animate-pulse rounded-3xl border border-slate-200 bg-white" />
        </div>
      </div>
    </div>
  );
}
