import type { Metadata } from "next";
import { Suspense } from "react";
import AdminServicesView from "@/components/admin/AdminServicesView";
import { AdminPageSkeleton } from "@/components/admin/AdminSkeletons";

export const metadata: Metadata = {
  title: "Manage Services — SalonBook Admin",
  description:
    "Review all salon services, edit details, toggle availability, or remove services.",
};

export const instant = false;

export default function AdminServicesPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton rows={5} columns={6} />}>
      <AdminServicesView />
    </Suspense>
  );
}
