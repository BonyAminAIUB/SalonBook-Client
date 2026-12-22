"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import type { AppointmentStatus, PaymentStatus } from "@/lib/api/appointments";
import { formatPaymentLabel, formatStatusLabel } from "@/lib/dashboard/format";

const badgeBase =
  "inline-flex items-center rounded-full px-3 py-1 font-body text-[12px] font-semibold leading-4 tracking-[0.4px]";

/** Appointment status pill matching the Stitch Customer Dashboard tokens. */
export function StatusBadge({ status }: { status: AppointmentStatus }) {
  const label = formatStatusLabel(status);

  if (status === "confirmed") {
    return (
      <span className={`${badgeBase} border border-[#206B41]/25 bg-[#206B41]/10 text-[#206B41]`}>
        {label}
      </span>
    );
  }
  if (status === "pending") {
    return <span className={`${badgeBase} bg-[#FFEEDB] text-[#785928]`}>{label}</span>;
  }
  if (status === "cancelled") {
    return (
      <span className={`${badgeBase} border border-[#BA1A1A]/25 bg-[#BA1A1A]/10 text-[#BA1A1A]`}>
        {label}
      </span>
    );
  }

  return (
    <span className={`${badgeBase} border border-[#EAE2D8] bg-[#F3ECE3] text-[#6E6561]`}>
      {label}
    </span>
  );
}

/** Payment status pill (Unpaid / Paid / Refunded). */
export function PaymentBadge({ paymentStatus }: { paymentStatus: PaymentStatus }) {
  const label = formatPaymentLabel(paymentStatus);

  if (paymentStatus === "paid") {
    return (
      <span className={`${badgeBase} border border-[#206B41]/25 bg-[#206B41]/10 text-[#206B41]`}>
        {label}
      </span>
    );
  }
  if (paymentStatus === "refunded") {
    return <span className={`${badgeBase} bg-[#FFEEDB] text-[#785928]`}>{label}</span>;
  }

  return (
    <span className={`${badgeBase} border border-[#EAE2D8] bg-[#F3ECE3] text-[#6E6561]`}>
      {label}
    </span>
  );
}

/** Service thumbnail with a graceful icon fallback (Stitch URLs are login-gated). */
export function ServiceThumb({
  src,
  alt,
  className = "h-11 w-11",
}: {
  src?: string | null;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span
        className={`${className} flex shrink-0 items-center justify-center rounded-[12px] border border-[#EAE2D8] bg-[#F3ECE3] text-[#C8A26A]`}
        aria-hidden="true"
      >
        <Sparkles className="h-4 w-4" />
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- external service image (Stitch / ImgBB), falls back to icon
    <img
      src={src}
      alt={alt}
      className={`${className} shrink-0 rounded-[12px] border border-[#EAE2D8] object-cover`}
      onError={() => setFailed(true)}
    />
  );
}
