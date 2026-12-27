import type { Metadata } from "next";
import AdminAppointmentsView from "@/components/admin/AdminAppointmentsView";

export const metadata: Metadata = {
  title: "Manage Appointments — SalonBook Admin",
  description:
    "Review every appointment request, confirm pending bookings, and cancel appointments.",
};

export const instant = false;

export default function AdminAppointmentsPage() {
  return <AdminAppointmentsView />;
}
