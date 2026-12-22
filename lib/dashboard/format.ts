import type { AppointmentStatus, PaymentStatus } from "@/lib/api/appointments";

/** "2026-12-28" -> "Dec 28, 2026" (local date, no timezone shift). */
export function formatAppointmentDate(iso: string): string {
  if (!iso) return "—";
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** ISO timestamp -> "Dec 21, 2026". */
export function formatRequestedDate(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** 65 -> "$65", 65.5 -> "$65.50". */
export function formatPrice(price: number): string {
  const value = Number(price ?? 0);
  if (!Number.isFinite(value)) return "$0";
  const isWhole = Number.isInteger(value);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: isWhole ? 0 : 2,
    maximumFractionDigits: isWhole ? 0 : 2,
  }).format(value);
}

export function formatStatusLabel(status: AppointmentStatus): string {
  switch (status) {
    case "pending":
      return "Pending";
    case "confirmed":
      return "Confirmed";
    case "cancelled":
      return "Cancelled";
    case "completed":
      return "Completed";
    default:
      return "Pending";
  }
}

export function formatPaymentLabel(paymentStatus: PaymentStatus): string {
  switch (paymentStatus) {
    case "paid":
      return "Paid";
    case "refunded":
      return "Refunded";
    default:
      return "Unpaid";
  }
}

/** "Nadia Rahman" -> "NR" (used by avatar fallbacks). */
export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/** "Nadia Rahman" -> "Nadia" (Overview greeting). */
export function firstNameOf(name: string, fallback = "there"): string {
  const first = name.trim().split(/\s+/)[0];
  return first || fallback;
}
