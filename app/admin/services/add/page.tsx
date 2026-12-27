import type { Metadata } from "next";
import AdminServiceFormView from "@/components/admin/AdminServiceFormView";

export const metadata: Metadata = {
  title: "Add Service — SalonBook Admin",
  description: "Create a new salon service for the SalonBook catalog.",
};

export const instant = false;

export default function AdminAddServicePage() {
  return <AdminServiceFormView />;
}
