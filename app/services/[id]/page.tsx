import type { Metadata } from "next";
import { Suspense } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ServiceDetail from "@/components/services/ServiceDetail";
import ServiceDetailSkeleton from "@/components/services/ServiceDetailSkeleton";

export const metadata: Metadata = {
  title: "Service Details — SalonBook",
  description:
    "View full service details and request an appointment at SalonBook.",
};

/**
 * This route is auth-gated and renders per-request (session + service data are
 * fetched at runtime), so there is no useful static shell to prerender — and
 * the shared Navbar's `usePathname()` can't be resolved for an unknown `[id]`
 * URL at build time. Opting out of instant-navigation validation is the
 * documented fix for that combination.
 */
export const instant = false;

/**
 * Protected service details + booking page.
 *
 * `params` is async in this Next.js version and, with `cacheComponents`,
 * must be awaited inside a `<Suspense>` boundary so the static shell
 * (navbar / footer / skeleton) can still be prerendered.
 * Auth (role / isBlocked) is enforced client-side against the Express API
 * before the booking form unlocks.
 */
export default function ServiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<ServiceDetailSkeleton />}>
          <ServiceDetailLoader params={params} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

async function ServiceDetailLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ServiceDetail serviceId={id} />;
}
