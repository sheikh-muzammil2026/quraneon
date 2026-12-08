export default function PublicLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading page content"
      className="min-h-[70vh] pb-16"
    >
      {/* Hero Band Skeleton */}
      <div className="skeleton-hero pt-12 pb-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto flex flex-col items-center text-center space-y-4">
          <div className="skeleton-shimmer-on-dark h-6 w-40 rounded-full" />
          <div className="skeleton-shimmer-on-dark h-10 w-72 sm:w-96" />
          <div className="skeleton-shimmer-on-dark h-4 w-full max-w-xl" />
        </div>
      </div>

      {/* Content Cards Skeleton */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 space-y-8">
        <div className="skeleton-card p-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="skeleton-shimmer h-11 flex-1 rounded-2xl" />
          <div className="flex items-center gap-2">
            <div className="skeleton-shimmer h-10 w-24 rounded-xl" />
            <div className="skeleton-shimmer h-10 w-24 rounded-xl" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[0, 1, 2, 3, 4, 5].map((idx) => (
            <div key={idx} className="skeleton-card overflow-hidden">
              <div className="skeleton-shimmer h-44 w-full rounded-none" />
              <div className="p-5 space-y-3">
                <div className="skeleton-shimmer h-4 w-24 rounded-full" />
                <div className="skeleton-shimmer h-6 w-3/4" />
                <div className="skeleton-shimmer h-4 w-full" />
                <div className="skeleton-shimmer h-4 w-2/3" />
                <div className="pt-3 flex items-center justify-between gap-3">
                  <div className="skeleton-shimmer h-6 w-20" />
                  <div className="skeleton-shimmer h-9 w-28 rounded-xl" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
