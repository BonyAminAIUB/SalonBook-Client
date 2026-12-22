/**
 * Skeleton placeholder for the `/services` catalog grid.
 * Mirrors the ServiceCard layout (16:10 image, badge, title, price row, copy).
 */
export default function ServicesSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading services"
      className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-xl border border-[#EAE2D8] bg-white shadow-[0_1px_3px_rgba(34,29,26,0.05)]"
        >
          <div className="aspect-[16/10] w-full animate-pulse bg-[#F3ECE3]" />
          <div className="flex flex-col gap-3 p-6">
            <div className="h-6 w-28 animate-pulse rounded-full bg-[#F3ECE3]" />
            <div className="h-6 w-3/4 animate-pulse rounded bg-[#F3ECE3]" />
            <div className="flex items-center justify-between border-b border-[#EAE2D8] pb-3">
              <div className="h-6 w-16 animate-pulse rounded bg-[#F3ECE3]" />
              <div className="h-4 w-20 animate-pulse rounded bg-[#F3ECE3]" />
            </div>
            <div className="h-4 w-full animate-pulse rounded bg-[#F3ECE3]" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-[#F3ECE3]" />
          </div>
          <div className="px-6 pb-6 pt-1">
            <div className="h-10 w-full animate-pulse rounded-full bg-[#F3ECE3]" />
          </div>
        </div>
      ))}
      <span className="sr-only">Loading services…</span>
    </div>
  );
}
