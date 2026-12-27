"use client";

import { ProfileEditor } from "@/components/dashboard/ProfileView";
import { useAdminUser } from "./AdminShell";

/** Admin Dashboard → My Profile: reuses the customer self-profile form. */
export default function AdminProfileView() {
  const user = useAdminUser();
  return <ProfileEditor user={user} signInCallback="/admin/profile" />;
}
