export default function DashboardLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading dashboard view"
      className="space-y-6 pb-8"
    >
      {/* Editorial Header Banner Skeleton */}
      <div className="skeleton-hero rounded-3xl p-6 sm:p-8 space-y-3">
        <div className="skeleton-shimmer-on-dark h-5 w-36 rounded-full" />
        <div className="skeleton-shimmer-on-dark h-8 w-64 sm:w-80" />
        <div className="skeleton-shimmer-on-dark h-4 w-full max-w-xl" />
      </div>

      {/* 4 KPI Metric Cards Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((idx) => (
          <div key={idx} className="skeleton-card p-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="skeleton-shimmer h-4 w-24" />
              <div className="skeleton-shimmer h-9 w-9 rounded-xl" />
            </div>
            <div className="skeleton-shimmer h-7 w-20" />
            <div className="skeleton-shimmer h-3 w-32" />
          </div>
        ))}
      </div>

      {/* Filter / Action Bar Skeleton */}
      <div className="skeleton-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="skeleton-shimmer h-9 w-28 rounded-xl" />
          <div className="skeleton-shimmer h-9 w-36 rounded-xl" />
        </div>
        <div className="skeleton-shimmer h-9 w-full sm:w-64 rounded-xl" />
      </div>

      {/* Main Content Table / Grid Skeleton */}
      <div className="skeleton-card p-5 space-y-4">
        <div className="flex items-center justify-between gap-3 pb-2 border-b border-[var(--color-secondary)]/25">
          <div className="skeleton-shimmer h-5 w-44" />
          <div className="skeleton-shimmer h-5 w-24" />
        </div>
        <div className="space-y-3">
          {[0, 1, 2, 3, 4, 5].map((row) => (
            <div
              key={row}
              className="grid grid-cols-12 gap-3 items-center py-2"
            >
              <div className="col-span-4 sm:col-span-3 skeleton-shimmer h-4" />
              <div className="col-span-4 sm:col-span-4 skeleton-shimmer h-4" />
              <div className="hidden sm:block sm:col-span-3 skeleton-shimmer h-4" />
              <div className="col-span-4 sm:col-span-2 skeleton-shimmer h-7 rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
