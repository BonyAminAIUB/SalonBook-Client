import type { Metadata } from "next";
import OverviewView from "@/components/dashboard/OverviewView";

export const metadata: Metadata = {
  title: "Customer Dashboard — SalonBook",
  description: "Track your SalonBook appointment requests, confirmations, and payments.",
};

export const instant = false;

export default function CustomerDashboardPage() {
  return <OverviewView />;
}
