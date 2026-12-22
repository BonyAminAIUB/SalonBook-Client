const bone = "animate-pulse rounded-[10px] bg-[#F3ECE3] motion-reduce:animate-none";

/** Four stat-placeholder cards matching the Overview statistics row. */
export function StatsSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 xl:grid-cols-4"
    >
      <span className="sr-only">Loading appointment statistics…</span>
      {[0, 1, 2, 3].map((item) => (
        <div
          key={item}
          aria-hidden="true"
          className="flex h-[132px] flex-col justify-between gap-4 rounded-[16px] border border-[#EAE2D8] bg-white p-6 shadow-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <div className={`${bone} h-4 w-24`} />
            <div className={`${bone} h-10 w-10 rounded-full`} />
          </div>
          <div className={`${bone} h-7 w-12`} />
        </div>
      ))}
    </div>
  );
}

/** White table card placeholder used while appointments load. */
export function AppointmentsTableSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="overflow-hidden rounded-[16px] border border-[#EAE2D8] bg-white shadow-sm"
    >
      <span className="sr-only">Loading appointments…</span>
      <div
        aria-hidden="true"
        className="flex flex-col gap-4 border-b border-[#EAE2D8] p-6 md:flex-row md:items-center md:justify-between"
      >
        <div className={`${bone} h-7 w-48`} />
        <div className="flex gap-2">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className={`${bone} h-7 w-16 rounded-full`} />
          ))}
        </div>
      </div>
      <div aria-hidden="true" className="divide-y divide-[#EAE2D8]">
        {[0, 1, 2, 3, 4, 5].slice(0, rows).map((row) => (
          <div key={row} className="flex items-center gap-4 px-6 py-4">
            <div className={`${bone} h-11 w-11 shrink-0 rounded-[12px]`} />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <div className={`${bone} h-4 w-40 max-w-full`} />
              <div className={`${bone} h-3 w-24 max-w-full`} />
            </div>
            <div className={`${bone} hidden h-4 w-24 md:block`} />
            <div className={`${bone} hidden h-6 w-20 rounded-full md:block`} />
            <div className={`${bone} h-7 w-24 rounded-full`} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Suspense fallback for `/dashboard/appointments` (page header + table card). */
export function AppointmentsPageSkeleton() {
  return (
    <div className="flex flex-col gap-8">
      <div aria-hidden="true" className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-3">
          <div className={`${bone} h-9 w-64 max-w-full`} />
          <div className={`${bone} h-5 w-80 max-w-full`} />
        </div>
        <div className={`${bone} h-10 w-44 rounded-full`} />
      </div>
      <AppointmentsTableSkeleton rows={5} />
    </div>
  );
}
