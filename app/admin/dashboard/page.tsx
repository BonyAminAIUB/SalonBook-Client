import type { Metadata } from "next";
import AdminOverviewView from "@/components/admin/AdminOverviewView";

export const metadata: Metadata = {
  title: "Admin Overview — SalonBook",
  description:
    "Monitor registered customers, active services, appointment requests, and successful payments.",
};

export const instant = false;

export default function AdminDashboardPage() {
  return <AdminOverviewView />;
}
