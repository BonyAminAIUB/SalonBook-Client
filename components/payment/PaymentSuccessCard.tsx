"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, CalendarDays, CheckCircle2, Home, ShieldCheck } from "lucide-react";

/**
 * Stripe Checkout success landing (`/payment/success?session_id=...`).
 *
 * Intentionally read-only: the client never updates paymentStatus here.
 * Only the verified Stripe webhook marks the appointment paid.
 */
export default function PaymentSuccessCard() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id")?.trim() ?? "";

  return (
    <section
      aria-labelledby="payment-success-heading"
      className="rounded-[16px] border border-[#EAE2D8] bg-white p-8 text-center shadow-sm sm:p-10"
    >
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#206B41]/10 text-[#206B41]">
        <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
      </span>

      <p className="mt-5 font-body text-[12px] font-semibold uppercase leading-4 tracking-[0.8px] text-[#206B41]">
        Payment Complete
      </p>
      <h1
        id="payment-success-heading"
        className="mt-1 font-heading text-[28px] font-semibold leading-9 text-balance text-[#231F1E] sm:text-[34px] sm:leading-[42px]"
      >
        Payment Successful
      </h1>
      <p className="mx-auto mt-3 max-w-md font-body text-sm leading-[21px] text-[#6E6561]">
        Thank you for your payment! Stripe has received your checkout, and your appointment will
        be marked as paid once the payment is confirmed.
      </p>

      {sessionId ? (
        <div className="mt-5 rounded-[12px] border border-[#EAE2D8] bg-[#FAF7F2] px-4 py-3 text-left">
          <p className="font-body text-[12px] font-semibold uppercase leading-4 tracking-[0.4px] text-[#6E6561]">
            Stripe Session Reference
          </p>
          <p className="mt-1 break-all font-mono text-[12px] leading-[18px] text-[#231F1E]">
            {sessionId}
          </p>
        </div>
      ) : null}

      <div className="mt-5 flex items-start gap-2.5 rounded-[12px] border border-[#EAE2D8] bg-[#FAF7F2] px-4 py-3 text-left">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#9D4E5A]" aria-hidden="true" />
        <p className="font-body text-xs leading-[18px] text-[#6E6561]">
          Payment status is updated only by Stripe&apos;s verified webhook — this page never
          changes your booking data directly. It usually updates within a few seconds; check My
          Appointments to see the latest status.
        </p>
      </div>

      <div className="mt-7 flex flex-col items-center gap-3">
        <Link
          href="/dashboard/appointments"
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#9D4E5A] px-6 py-3 font-body text-[15px] font-semibold leading-5 tracking-[0.1px] text-white shadow-sm transition-colors duration-150 hover:bg-[#823B46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2"
        >
          <CalendarDays className="h-4 w-4" aria-hidden="true" />
          <span>View My Appointments</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>

        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          <Link
            href="/services"
            className="inline-flex items-center gap-1 rounded-full px-2 py-1 font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#9D4E5A] transition-colors duration-150 hover:text-[#823B46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2"
          >
            Browse Services
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1 rounded-full px-2 py-1 font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#6E6561] transition-colors duration-150 hover:text-[#231F1E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2"
          >
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
