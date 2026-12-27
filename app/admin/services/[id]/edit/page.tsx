import type { Metadata } from "next";
import { Suspense } from "react";
import AdminServiceFormView from "@/components/admin/AdminServiceFormView";
import { AdminFormSkeleton } from "@/components/admin/AdminSkeletons";

export const metadata: Metadata = {
  title: "Update Service — SalonBook Admin",
  description: "Edit an existing salon service in the SalonBook catalog.",
};

/**
 * Auth-gated dynamic admin route: the loaded service + shared admin shell
 * (with its `usePathname()` navigation) render per-request for unknown ids.
 */
export const instant = false;

export default function AdminEditServicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<AdminFormSkeleton />}>
      <AdminEditServiceLoader params={params} />
    </Suspense>
  );
}

async function AdminEditServiceLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AdminServiceFormView serviceId={id} />;
}
