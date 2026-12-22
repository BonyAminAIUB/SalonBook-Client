"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowUpRight, Loader2, TriangleAlert, X } from "lucide-react";
import type { CustomerAppointment } from "@/lib/api/appointments";
import {
  formatAppointmentDate,
  formatPrice,
  formatRequestedDate,
} from "@/lib/dashboard/format";
import { PaymentBadge, ServiceThumb, StatusBadge } from "./AppointmentBadges";

function useDialogDismiss(onClose: () => void, locked = false) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !locked) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose, locked]);
}

/** Read-only details dialog for one appointment. */
export function AppointmentDetailsModal({
  appointment,
  onClose,
}: {
  appointment: CustomerAppointment;
  onClose: () => void;
}) {
  useDialogDismiss(onClose);

  const rows = [
    {
      label: "Date & Time",
      value: `${formatAppointmentDate(appointment.appointmentDate)} · ${appointment.timeSlot}`,
    },
    { label: "Price", value: formatPrice(appointment.price) },
    {
      label: "Duration",
      value: appointment.duration > 0 ? `${appointment.duration} min` : "—",
    },
    { label: "Requested", value: formatRequestedDate(appointment.createdAt) },
  ];

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close appointment details"
        tabIndex={-1}
        className="absolute inset-0 cursor-default bg-[#231F1E]/50 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="appointment-details-title"
        className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[16px] border border-[#EAE2D8] bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#EAE2D8] px-6 py-4">
          <h2
            id="appointment-details-title"
            className="font-heading text-[22px] font-semibold leading-[30px] text-[#231F1E]"
          >
            Appointment Details
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close appointment details"
            className="rounded-full p-1.5 text-[#6E6561] transition-colors hover:bg-[#F3ECE3] hover:text-[#231F1E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-col gap-5 px-6 py-5">
          {/* Service summary */}
          <div className="flex items-center gap-3 rounded-[12px] border border-[#EAE2D8] bg-[#FAF7F2] p-3">
            <ServiceThumb
              src={appointment.serviceImage}
              alt={appointment.serviceName || "Salon service"}
              className="h-16 w-16"
            />
            <div className="min-w-0">
              <p className="font-body text-base font-semibold leading-6 text-[#231F1E]">
                {appointment.serviceName || "Salon appointment"}
              </p>
              <p className="font-body text-[12px] font-semibold leading-4 tracking-[0.4px] text-[#6E6561]">
                {appointment.serviceCategory || "Salon service"}
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {rows.map((row) => (
              <div key={row.label} className="flex flex-col gap-1">
                <dt className="font-body text-[12px] font-semibold uppercase leading-4 tracking-[0.4px] text-[#6E6561]">
                  {row.label}
                </dt>
                <dd className="font-body text-sm leading-[21px] text-[#231F1E] tabular-nums">
                  {row.value}
                </dd>
              </div>
            ))}
            <div className="flex flex-col gap-1">
              <dt className="font-body text-[12px] font-semibold uppercase leading-4 tracking-[0.4px] text-[#6E6561]">
                Status
              </dt>
              <dd>
                <StatusBadge status={appointment.status} />
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="font-body text-[12px] font-semibold uppercase leading-4 tracking-[0.4px] text-[#6E6561]">
                Payment
              </dt>
              <dd>
                <PaymentBadge paymentStatus={appointment.paymentStatus} />
              </dd>
            </div>
          </dl>

          <div className="flex flex-col gap-1">
            <p className="font-body text-[12px] font-semibold uppercase leading-4 tracking-[0.4px] text-[#6E6561]">
              Notes
            </p>
            <p className="whitespace-pre-line rounded-[10px] border border-[#EAE2D8] bg-[#FAF7F2] px-3.5 py-2.5 font-body text-sm leading-[21px] text-[#231F1E]">
              {appointment.notes?.trim() || "No notes provided."}
            </p>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-[#EAE2D8] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          {appointment.serviceId ? (
            <Link
              href={`/services/${appointment.serviceId}`}
              className="inline-flex items-center justify-center gap-1 rounded-full px-3 py-2 font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#9D4E5A] transition-colors hover:text-[#823B46]"
            >
              <span>View Service</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-full border border-[#EAE2D8] bg-white px-5 py-2.5 font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#231F1E] transition-colors hover:border-[#9D4E5A] hover:text-[#9D4E5A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/** Confirmation dialog shown before cancelling a PENDING appointment request. */
export function CancelAppointmentDialog({
  appointment,
  busy,
  onClose,
  onConfirm,
}: {
  appointment: CustomerAppointment;
  busy: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  useDialogDismiss(onClose, busy);

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close cancel confirmation"
        tabIndex={-1}
        disabled={busy}
        className="absolute inset-0 cursor-default bg-[#231F1E]/50 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="cancel-dialog-title"
        aria-describedby="cancel-dialog-description"
        className="relative z-10 w-full max-w-md rounded-[16px] border border-[#EAE2D8] bg-white p-6 shadow-2xl"
      >
        <div className="flex flex-col gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#BA1A1A]/10 text-[#BA1A1A]">
            <TriangleAlert className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1.5">
            <h2
              id="cancel-dialog-title"
              className="font-heading text-[22px] font-semibold leading-[30px] text-[#231F1E]"
            >
              Cancel this appointment request?
            </h2>
            <p
              id="cancel-dialog-description"
              className="font-body text-sm leading-[21px] text-[#6E6561]"
            >
              This will cancel your pending request for{" "}
              <span className="font-semibold text-[#231F1E]">
                {appointment.serviceName || "this service"}
              </span>{" "}
              on{" "}
              <span className="font-semibold text-[#231F1E]">
                {formatAppointmentDate(appointment.appointmentDate)}
              </span>{" "}
              at{" "}
              <span className="font-semibold text-[#231F1E]">{appointment.timeSlot}</span>. Your
              time slot will be released, and you can request a new appointment any time.
            </p>
          </div>
          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              autoFocus
              onClick={onClose}
              disabled={busy}
              className="inline-flex items-center justify-center rounded-full border border-[#EAE2D8] bg-white px-5 py-2.5 font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#231F1E] transition-colors hover:border-[#9D4E5A] hover:text-[#9D4E5A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Keep Appointment
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={busy}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#BA1A1A] px-5 py-2.5 font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-white transition-colors hover:bg-[#9C1616] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BA1A1A] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
              <span>{busy ? "Cancelling…" : "Yes, Cancel Request"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
