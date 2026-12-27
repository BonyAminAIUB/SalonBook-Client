import type { Metadata } from "next";
import { Suspense } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PaymentCancelCard from "@/components/payment/PaymentCancelCard";
import PaymentResultSkeleton from "@/components/payment/PaymentResultSkeleton";

export const metadata: Metadata = {
  title: "Payment Cancelled — SalonBook",
  description: "Your SalonBook checkout was cancelled and no charge was made.",
};

export default function PaymentCancelPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-[#FAF7F2] px-4 py-12 md:py-20">
        <div className="mx-auto w-full max-w-lg">
          <Suspense fallback={<PaymentResultSkeleton />}>
            <PaymentCancelCard />
          </Suspense>
        </div>
      </main>
      <Footer />
    </>
  );
}
