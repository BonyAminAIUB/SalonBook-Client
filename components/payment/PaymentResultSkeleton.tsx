const bone = "animate-pulse rounded-[10px] bg-[#F3ECE3] motion-reduce:animate-none";

/** Suspense fallback while `useSearchParams()` resolves on payment result pages. */
export default function PaymentResultSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-[16px] border border-[#EAE2D8] bg-white p-8 text-center shadow-sm sm:p-10"
    >
      <span className="sr-only">Loading payment result…</span>
      <div aria-hidden="true" className="flex flex-col items-center gap-4">
        <div className={`${bone} h-16 w-16 rounded-full`} />
        <div className={`${bone} h-8 w-56 max-w-full`} />
        <div className={`${bone} h-4 w-full`} />
        <div className={`${bone} h-4 w-4/5`} />
        <div className={`${bone} mt-2 h-12 w-full rounded-[12px]`} />
        <div className={`${bone} mt-2 h-11 w-full rounded-full`} />
        <div className={`${bone} h-9 w-40 rounded-full`} />
      </div>
    </div>
  );
}
