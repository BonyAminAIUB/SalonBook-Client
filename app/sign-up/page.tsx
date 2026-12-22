import type { Metadata } from "next";
import { Suspense } from "react";
import AuthShell from "@/components/auth/AuthShell";
import AuthFormSkeleton from "@/components/auth/AuthFormSkeleton";
import SignUpForm from "@/components/auth/SignUpForm";

export const metadata: Metadata = {
  title: "Create an Account — SalonBook",
  description:
    "Create your SalonBook customer account to request appointments and book your next visit.",
};

export default function SignUpPage() {
  return (
    <AuthShell>
      <Suspense fallback={<AuthFormSkeleton />}>
        <SignUpForm />
      </Suspense>
    </AuthShell>
  );
}
