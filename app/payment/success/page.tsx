import type { Metadata } from "next";
import { Suspense } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PaymentSuccessCard from "@/components/payment/PaymentSuccessCard";
import PaymentResultSkeleton from "@/components/payment/PaymentResultSkeleton";

export const metadata: Metadata = {
  title: "Payment Successful — SalonBook",
  description: "Your SalonBook payment was received and will be confirmed by Stripe.",
};

export default function PaymentSuccessPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-[#FAF7F2] px-4 py-12 md:py-20">
        <div className="mx-auto w-full max-w-lg">
          <Suspense fallback={<PaymentResultSkeleton />}>
            <PaymentSuccessCard />
          </Suspense>
        </div>
      </main>
      <Footer />
    </>
  );
}
