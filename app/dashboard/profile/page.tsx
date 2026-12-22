import type { Metadata } from "next";
import ProfileView from "@/components/dashboard/ProfileView";

export const metadata: Metadata = {
  title: "My Profile — SalonBook",
  description: "Manage your SalonBook name, phone number, and profile photo.",
};

export const instant = false;

export default function MyProfilePage() {
  return <ProfileView />;
}
