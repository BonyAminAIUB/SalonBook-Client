import type { Metadata } from "next";
import AdminProfileView from "@/components/admin/AdminProfileView";

export const metadata: Metadata = {
  title: "My Profile — SalonBook Admin",
  description: "Manage your SalonBook admin name, phone number, and profile photo.",
};

export const instant = false;

export default function AdminProfilePage() {
  return <AdminProfileView />;
}
