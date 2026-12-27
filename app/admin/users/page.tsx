import type { Metadata } from "next";
import AdminUsersView from "@/components/admin/AdminUsersView";

export const metadata: Metadata = {
  title: "Manage Users — SalonBook Admin",
  description: "Review registered customer accounts and manage booking access.",
};

export const instant = false;

export default function AdminUsersPage() {
  return <AdminUsersView />;
}
