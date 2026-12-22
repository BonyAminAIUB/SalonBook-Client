import type { Metadata } from "next";
import { Suspense } from "react";
import AppointmentsView from "@/components/dashboard/AppointmentsView";
import { AppointmentsPageSkeleton } from "@/components/dashboard/DashboardSkeleton";

export const metadata: Metadata = {
  title: "My Appointments — SalonBook",
  description: "Review your SalonBook appointment requests, cancel pending ones, and pay online.",
};

export const instant = false;

export default function MyAppointmentsPage() {
  return (
    <Suspense fallback={<AppointmentsPageSkeleton />}>
      <AppointmentsView />
    </Suspense>
  );
}
