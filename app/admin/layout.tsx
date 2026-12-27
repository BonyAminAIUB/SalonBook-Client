import type { ReactNode } from "react";
import AdminShell from "@/components/admin/AdminShell";

/**
 * Admin routes are client-guarded against the Express API (session + role),
 * so there is no meaningful static shell.
 */
export const instant = false;

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
