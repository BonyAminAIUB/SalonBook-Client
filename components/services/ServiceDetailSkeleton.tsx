/**
 * Loading skeleton for `/services/[id]` — mirrors the two-column
 * showcase + sticky booking card layout while data is in flight.
 */
export default function ServiceDetailSkeleton() {
  return (
    <div role="status" aria-label="Loading service details" className="animate-pulse">
      {/* Breadcrumb bar */}
      <div className="border-b border-[#EAE2D8]/60 bg-[#FAF7F2] py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="h-4 w-64 rounded bg-[#F3ECE3]" />
          <div className="h-4 w-28 rounded bg-[#F3ECE3]" />
        </div>
      </div>

      <div className="bg-[#FAF7F2] py-10 md:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Left column: image + detail card */}
            <div className="flex flex-col gap-6 lg:col-span-7">
              <div className="aspect-video w-full rounded-xl border border-[#EAE2D8] bg-[#F3ECE3]" />
              <div className="rounded-xl border border-[#EAE2D8] bg-white p-6 shadow-[0_1px_3px_rgba(34,29,26,0.05)] md:p-8">
                <div className="flex gap-2">
                  <div className="h-6 w-36 rounded-full bg-[#F3ECE3]" />
                  <div className="h-6 w-20 rounded-full bg-[#F3ECE3]" />
                </div>
                <div className="mt-5 h-9 w-3/4 rounded bg-[#F3ECE3]" />
                <div className="mt-5 grid grid-cols-2 rounded-xl border border-[#EAE2D8] bg-[#FAF7F2]">
                  <div className="p-4">
                    <div className="h-3 w-16 rounded bg-[#F3ECE3]" />
                    <div className="mt-2 h-6 w-14 rounded bg-[#F3ECE3]" />
                  </div>
                  <div className="border-l border-[#EAE2D8] p-4">
                    <div className="h-3 w-32 rounded bg-[#F3ECE3]" />
                    <div className="mt-2 h-6 w-20 rounded bg-[#F3ECE3]" />
                  </div>
                </div>
                <div className="mt-6 h-6 w-44 rounded bg-[#F3ECE3]" />
                <div className="mt-3 space-y-2">
                  <div className="h-4 w-full rounded bg-[#F3ECE3]" />
                  <div className="h-4 w-full rounded bg-[#F3ECE3]" />
                  <div className="h-4 w-5/6 rounded bg-[#F3ECE3]" />
                </div>
              </div>
            </div>

            {/* Right column: booking card */}
            <div className="lg:col-span-5 lg:sticky lg:top-24">
              <div className="rounded-xl border border-[#EAE2D8] bg-white p-6 shadow-[0_1px_3px_rgba(34,29,26,0.05)] md:p-8">
                <div className="h-7 w-64 rounded bg-[#F3ECE3]" />
                <div className="mt-2 h-4 w-52 rounded bg-[#F3ECE3]" />
                <div className="mt-6 h-4 w-32 rounded bg-[#F3ECE3]" />
                <div className="mt-2 h-11 w-full rounded-xl bg-[#F3ECE3]" />
                <div className="mt-5 h-4 w-40 rounded bg-[#F3ECE3]" />
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, index) => (
                    <div key={index} className="h-10 rounded-xl bg-[#F3ECE3]" />
                  ))}
                </div>
                <div className="mt-5 h-4 w-44 rounded bg-[#F3ECE3]" />
                <div className="mt-2 h-20 w-full rounded-xl bg-[#F3ECE3]" />
                <div className="mt-5 rounded-xl border border-[#EAE2D8] bg-[#FAF7F2] p-4">
                  <div className="h-4 w-full rounded bg-[#F3ECE3]" />
                  <div className="mt-3 h-4 w-full rounded bg-[#F3ECE3]" />
                  <div className="mt-3 h-5 w-28 rounded bg-[#F3ECE3]" />
                </div>
                <div className="mt-5 h-12 w-full rounded-full bg-[#F3ECE3]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
