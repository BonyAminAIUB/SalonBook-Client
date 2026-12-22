import type { Metadata } from "next";
import { Suspense } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SignInForm from "@/components/auth/SignInForm";

export const metadata: Metadata = {
  title: "Sign In — SalonBook",
  description: "Sign in to your SalonBook account to request and manage appointments.",
};

function SignInFallback() {
  return (
    <div
      role="status"
      aria-label="Loading sign in form"
      className="animate-pulse rounded-xl border border-[#EAE2D8] bg-white p-6 shadow-[0_1px_3px_rgba(34,29,26,0.05)] sm:p-8"
    >
      <div className="mx-auto h-8 w-48 rounded bg-[#F3ECE3]" />
      <div className="mx-auto mt-3 h-4 w-64 rounded bg-[#F3ECE3]" />
      <div className="mt-8 h-4 w-20 rounded bg-[#F3ECE3]" />
      <div className="mt-2 h-11 w-full rounded-xl bg-[#F3ECE3]" />
      <div className="mt-4 h-4 w-20 rounded bg-[#F3ECE3]" />
      <div className="mt-2 h-11 w-full rounded-xl bg-[#F3ECE3]" />
      <div className="mt-6 h-11 w-full rounded-full bg-[#F3ECE3]" />
    </div>
  );
}

export default function SignInPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <section aria-label="Sign in" className="bg-[#FAF7F2] py-14 md:py-20">
          <div className="mx-auto max-w-md px-4 sm:px-6">
            <Suspense fallback={<SignInFallback />}>
              <SignInForm />
            </Suspense>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
