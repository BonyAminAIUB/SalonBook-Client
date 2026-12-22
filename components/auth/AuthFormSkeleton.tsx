/** Card-body skeleton shown while the auth page's search params resolve. */
export default function AuthFormSkeleton() {
  return (
    <div role="status" aria-label="Loading form" className="flex animate-pulse flex-col gap-4">
      <div className="h-7 w-44 rounded bg-[#F3ECE3]" />
      <div className="h-4 w-64 rounded bg-[#F3ECE3]" />
      <div className="h-4 w-20 rounded bg-[#F3ECE3]" />
      <div className="h-11 w-full rounded-[10px] bg-[#F3ECE3]" />
      <div className="h-4 w-20 rounded bg-[#F3ECE3]" />
      <div className="h-11 w-full rounded-[10px] bg-[#F3ECE3]" />
      <div className="h-11 w-full rounded-full bg-[#F3ECE3]" />
      <div className="h-10 w-full rounded-full bg-[#F3ECE3]" />
    </div>
  );
}
