import type { Metadata } from "next";
import AdminTransactionsView from "@/components/admin/AdminTransactionsView";

export const metadata: Metadata = {
  title: "Transactions — SalonBook Admin",
  description: "Read-only log of Stripe Checkout payments for SalonBook appointments.",
};

export const instant = false;

export default function AdminTransactionsPage() {
  return <AdminTransactionsView />;
}
