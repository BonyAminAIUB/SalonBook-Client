import type { ReactNode } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";

/**
 * Customer dashboard routes are client-guarded against the Express API
 * (session + role + isBlocked), so there is no meaningful static shell.
 */
export const instant = false;

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}
