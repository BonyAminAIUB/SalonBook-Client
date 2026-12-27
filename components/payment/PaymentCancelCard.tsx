"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CreditCard,
  Home,
  Loader2,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { ApiError, clearAuthToken, getAuthToken } from "@/lib/api/http";
import { createCheckoutSessionUrl } from "@/lib/api/appointments";
import { setAuthUser } from "@/lib/auth-store";

/**
 * Stripe Checkout cancel landing (`/payment/cancel?appointment_id=...`).
 * The appointment stays confirmed + unpaid; the customer can retry payment
 * (which starts a brand-new Stripe Checkout session) or return to appointments.
 */
export default function PaymentCancelCard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const appointmentId = searchParams.get("appointment_id")?.trim() ?? "";

  const [retrying, setRetrying] = useState(false);
  const [retryError, setRetryError] = useState<string | null>(null);

  const handleRetry = useCallback(async () => {
    if (!appointmentId || retrying) return;

    if (!getAuthToken()) {
      router.push(
        `/sign-in?callbackUrl=${encodeURIComponent("/dashboard/appointments")}`
      );
      return;
    }

    setRetryError(null);
    setRetrying(true);
    try {
      const url = await createCheckoutSessionUrl(appointmentId);
      window.location.assign(url);
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 401) {
          clearAuthToken();
          setAuthUser(null);
          router.push(
            `/sign-in?callbackUrl=${encodeURIComponent("/dashboard/appointments")}`
          );
          return;
        }
        setRetryError(error.message);
      } else {
        setRetryError("We couldn't restart checkout. Please try again.");
      }
      setRetrying(false);
    }
  }, [appointmentId, retrying, router]);

  return (
    <section
      aria-labelledby="payment-cancel-heading"
      className="rounded-[16px] border border-[#EAE2D8] bg-white p-8 text-center shadow-sm sm:p-10"
    >
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FFEEDB] text-[#785928]">
        <XCircle className="h-8 w-8" aria-hidden="true" />
      </span>

      <p className="mt-5 font-body text-[12px] font-semibold uppercase leading-4 tracking-[0.8px] text-[#785928]">
        Checkout Cancelled
      </p>
      <h1
        id="payment-cancel-heading"
        className="mt-1 font-heading text-[28px] font-semibold leading-9 text-balance text-[#231F1E] sm:text-[34px] sm:leading-[42px]"
      >
        Payment Cancelled
      </h1>
      <p className="mx-auto mt-3 max-w-md font-body text-sm leading-[21px] text-[#6E6561]">
        No charge was made. Your appointment is still reserved as confirmed and unpaid — you can
        retry the payment whenever you&apos;re ready.
      </p>

      <div className="mt-5 flex items-start gap-2.5 rounded-[12px] border border-[#EAE2D8] bg-[#FAF7F2] px-4 py-3 text-left">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#9D4E5A]" aria-hidden="true" />
        <p className="font-body text-xs leading-[18px] text-[#6E6561]">
          Retrying starts a fresh, secure Stripe Checkout session for the same appointment. If
          you completed a payment in another tab, your appointment status will update once Stripe
          confirms it.
        </p>
      </div>

      {retryError ? (
        <p
          role="alert"
          className="mt-4 rounded-[12px] border border-[#F3BFC0] bg-[#FFF1F1] px-4 py-3 text-left font-body text-sm leading-5 text-[#BA1A1A]"
        >
          {retryError}
        </p>
      ) : null}

      <div className="mt-7 flex flex-col items-center gap-3">
        {appointmentId ? (
          <button
            type="button"
            onClick={handleRetry}
            disabled={retrying}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#9D4E5A] px-6 py-3 font-body text-[15px] font-semibold leading-5 tracking-[0.1px] text-white shadow-sm transition-colors duration-150 hover:bg-[#823B46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {retrying ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{retrying ? "Starting Checkout…" : "Retry Payment"}</span>
          </button>
        ) : (
          <Link
            href="/dashboard/appointments"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#9D4E5A] px-6 py-3 font-body text-[15px] font-semibold leading-5 tracking-[0.1px] text-white shadow-sm transition-colors duration-150 hover:bg-[#823B46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2"
          >
            <CreditCard className="h-4 w-4" aria-hidden="true" />
            <span>Pay from My Appointments</span>
          </Link>
        )}

        <Link
          href="/dashboard/appointments"
          className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#EAE2D8] bg-white px-6 py-3 font-body text-[15px] font-semibold leading-5 tracking-[0.1px] text-[#231F1E] transition-colors duration-150 hover:border-[#9D4E5A] hover:text-[#9D4E5A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to My Appointments</span>
        </Link>

        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          <Link
            href="/services"
            className="inline-flex items-center gap-1 rounded-full px-2 py-1 font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#9D4E5A] transition-colors duration-150 hover:text-[#823B46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2"
          >
            <span>Browse Services</span>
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
