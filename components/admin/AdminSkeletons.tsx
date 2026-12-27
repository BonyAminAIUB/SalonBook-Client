const bone = "animate-pulse rounded-[10px] bg-[#F3ECE3] motion-reduce:animate-none";

/** Grid of KPI card placeholders for the Admin Overview. */
export function AdminStatsSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3"
    >
      <span className="sr-only">Loading dashboard statistics…</span>
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="flex h-[132px] flex-col justify-between gap-4 rounded-[16px] border border-[#EAE2D8] bg-white p-6 shadow-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <div className={`${bone} h-4 w-28`} />
            <div className={`${bone} h-10 w-10 rounded-full`} />
          </div>
          <div className={`${bone} h-7 w-14`} />
        </div>
      ))}
    </div>
  );
}

/** White table card placeholder with a header row and data rows. */
export function AdminTableSkeleton({
  rows = 5,
  columns = 6,
  title = true,
}: {
  rows?: number;
  columns?: number;
  title?: boolean;
}) {
  const safeRows = Math.max(1, Math.min(rows, 8));
  const safeColumns = Math.max(2, Math.min(columns, 9));

  return (
    <div
      role="status"
      aria-live="polite"
      className="overflow-hidden rounded-[16px] border border-[#EAE2D8] bg-white shadow-sm"
    >
      <span className="sr-only">Loading data…</span>
      {title ? (
        <div
          aria-hidden="true"
          className="flex flex-col gap-4 border-b border-[#EAE2D8] p-6 md:flex-row md:items-center md:justify-between"
        >
          <div className={`${bone} h-7 w-52`} />
          <div className="flex gap-2">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className={`${bone} h-7 w-16 rounded-full`} />
            ))}
          </div>
        </div>
      ) : null}
      <div aria-hidden="true" className="divide-y divide-[#EAE2D8]">
        {Array.from({ length: safeRows }, (_, row) => (
          <div key={row} className="flex items-center gap-4 px-5 py-4">
            {Array.from({ length: safeColumns }, (_, column) => (
              <div
                key={column}
                className={`${bone} h-4 ${column === 0 ? "w-36" : "w-20"} max-w-full shrink`}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Page header + table card skeleton used as Suspense fallback and loading state. */
export function AdminPageSkeleton({
  rows = 5,
  columns = 6,
}: {
  rows?: number;
  columns?: number;
}) {
  return (
    <div className="flex flex-col gap-8">
      <div
        aria-hidden="true"
        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
      >
        <div className="flex flex-col gap-3">
          <div className={`${bone} h-9 w-64 max-w-full`} />
          <div className={`${bone} h-5 w-96 max-w-full`} />
        </div>
        <div className={`${bone} h-10 w-44 rounded-full`} />
      </div>
      <AdminTableSkeleton rows={rows} columns={columns} />
    </div>
  );
}

/** Form page skeleton for the admin service edit loader. */
export function AdminFormSkeleton() {
  return (
    <div className="flex flex-col gap-8">
      <div aria-hidden="true" className="flex flex-col gap-3">
        <div className={`${bone} h-9 w-56 max-w-full`} />
        <div className={`${bone} h-5 w-80 max-w-full`} />
      </div>
      <div className="flex w-full max-w-3xl flex-col gap-5 rounded-[16px] border border-[#EAE2D8] bg-white p-6 shadow-sm">
        {[0, 1, 2].map((item) => (
          <div key={item} aria-hidden="true" className="flex flex-col gap-2">
            <div className={`${bone} h-4 w-28`} />
            <div className={`${bone} h-11 w-full`} />
          </div>
        ))}
        <div aria-hidden="true" className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <div className={`${bone} h-4 w-20`} />
            <div className={`${bone} h-11 w-full`} />
          </div>
          <div className="flex flex-col gap-2">
            <div className={`${bone} h-4 w-24`} />
            <div className={`${bone} h-11 w-full`} />
          </div>
        </div>
        <div aria-hidden="true" className="flex flex-col gap-2">
          <div className={`${bone} h-4 w-24`} />
          <div className={`${bone} h-24 w-full`} />
        </div>
      </div>
    </div>
  );
}
