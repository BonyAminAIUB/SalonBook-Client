"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Loader2,
  Mail,
  Phone,
  Trash2,
  TriangleAlert,
  UserRound,
  X,
} from "lucide-react";
import type { AdminAppointment, AdminUser } from "@/lib/api/admin";
import type { Service } from "@/lib/data/services";
import {
  formatAppointmentDate,
  formatPrice,
  formatRequestedDate,
  initialsOf,
} from "@/lib/dashboard/format";
import { PaymentBadge, ServiceThumb, StatusBadge } from "@/components/dashboard/AppointmentBadges";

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

const dialogShell =
  "relative z-10 max-h-[90vh] w-full overflow-y-auto rounded-[16px] border border-[#EAE2D8] bg-white shadow-2xl";

const labelClass =
  "font-body text-[12px] font-semibold uppercase leading-4 tracking-[0.4px] text-[#6E6561]";

const outlineButton =
  "inline-flex items-center justify-center rounded-full border border-[#EAE2D8] bg-white px-5 py-2.5 font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#231F1E] transition-colors hover:border-[#9D4E5A] hover:text-[#9D4E5A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

/* --------------------------- appointment details --------------------------- */

/** Read-only appointment details dialog for admins. */
export function AdminAppointmentDetailsModal({
  appointment,
  onClose,
}: {
  appointment: AdminAppointment;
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
        aria-labelledby="admin-appointment-details-title"
        className={`${dialogShell} max-w-lg`}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#EAE2D8] px-6 py-4">
          <h2
            id="admin-appointment-details-title"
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
          {/* Customer */}
          <div className="flex flex-col gap-1.5 rounded-[12px] border border-[#EAE2D8] bg-[#FAF7F2] p-3.5">
            <p className={labelClass}>Customer</p>
            <p className="font-body text-base font-semibold leading-6 text-[#231F1E]">
              {appointment.customerName || "Customer"}
            </p>
            {appointment.customerEmail ? (
              <p className="inline-flex items-center gap-1.5 font-body text-sm leading-[21px] text-[#6E6561]">
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="break-all">{appointment.customerEmail}</span>
              </p>
            ) : null}
            {appointment.customerPhone ? (
              <p className="inline-flex items-center gap-1.5 font-body text-sm leading-[21px] text-[#6E6561]">
                <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{appointment.customerPhone}</span>
              </p>
            ) : null}
          </div>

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
                <dt className={labelClass}>{row.label}</dt>
                <dd className="font-body text-sm leading-[21px] text-[#231F1E] tabular-nums">
                  {row.value}
                </dd>
              </div>
            ))}
            <div className="flex flex-col gap-1">
              <dt className={labelClass}>Status</dt>
              <dd>
                <StatusBadge status={appointment.status} />
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className={labelClass}>Payment</dt>
              <dd>
                <PaymentBadge paymentStatus={appointment.paymentStatus} />
              </dd>
            </div>
          </dl>

          <div className="flex flex-col gap-1">
            <p className={labelClass}>Message</p>
            <p className="whitespace-pre-line rounded-[10px] border border-[#EAE2D8] bg-[#FAF7F2] px-3.5 py-2.5 font-body text-sm leading-[21px] text-[#231F1E]">
              {appointment.notes?.trim() || "No message provided."}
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
          <button type="button" onClick={onClose} className={outlineButton}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/* --------------------------- cancel confirmation --------------------------- */

/** Confirmation dialog before an admin cancels a pending/confirmed appointment. */
export function AdminCancelAppointmentDialog({
  appointment,
  busy,
  onClose,
  onConfirm,
}: {
  appointment: AdminAppointment;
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
        aria-labelledby="admin-cancel-dialog-title"
        aria-describedby="admin-cancel-dialog-description"
        className={`${dialogShell} max-w-md`}
      >
        <div className="flex flex-col gap-4 p-6">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#BA1A1A]/10 text-[#BA1A1A]">
            <TriangleAlert className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1.5">
            <h2
              id="admin-cancel-dialog-title"
              className="font-heading text-[22px] font-semibold leading-[30px] text-[#231F1E]"
            >
              Cancel this appointment?
            </h2>
            <p
              id="admin-cancel-dialog-description"
              className="font-body text-sm leading-[21px] text-[#6E6561]"
            >
              This will cancel{" "}
              <span className="font-semibold text-[#231F1E]">
                {appointment.customerName || "the customer"}&apos;s
              </span>{" "}
              appointment for{" "}
              <span className="font-semibold text-[#231F1E]">
                {appointment.serviceName || "this service"}
              </span>{" "}
              on{" "}
              <span className="font-semibold text-[#231F1E]">
                {formatAppointmentDate(appointment.appointmentDate)}
              </span>{" "}
              at{" "}
              <span className="font-semibold text-[#231F1E]">{appointment.timeSlot}</span>. The time
              slot will be released.
              {appointment.paymentStatus === "paid"
                ? " This appointment is already paid — refunds are handled separately in Stripe."
                : ""}
            </p>
          </div>
          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              autoFocus
              onClick={onClose}
              disabled={busy}
              className={outlineButton}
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
              <span>{busy ? "Cancelling…" : "Yes, Cancel Appointment"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ delete service ----------------------------- */

/** Confirmation dialog before permanently deleting a service. */
export function DeleteServiceDialog({
  service,
  busy,
  onClose,
  onConfirm,
}: {
  service: Service;
  busy: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  useDialogDismiss(onClose, busy);

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close delete confirmation"
        tabIndex={-1}
        disabled={busy}
        className="absolute inset-0 cursor-default bg-[#231F1E]/50 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-service-dialog-title"
        aria-describedby="delete-service-dialog-description"
        className={`${dialogShell} max-w-md`}
      >
        <div className="flex flex-col gap-4 p-6">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#BA1A1A]/10 text-[#BA1A1A]">
            <Trash2 className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1.5">
            <h2
              id="delete-service-dialog-title"
              className="font-heading text-[22px] font-semibold leading-[30px] text-[#231F1E]"
            >
              Delete this service?
            </h2>
            <p
              id="delete-service-dialog-description"
              className="font-body text-sm leading-[21px] text-[#6E6561]"
            >
              <span className="font-semibold text-[#231F1E]">
                {service.serviceName || "This service"}
              </span>{" "}
              will be permanently removed from the catalog. Existing appointments keep their saved
              service details. This action can&apos;t be undone.
            </p>
          </div>
          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              autoFocus
              onClick={onClose}
              disabled={busy}
              className={outlineButton}
            >
              Keep Service
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={busy}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#BA1A1A] px-5 py-2.5 font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-white transition-colors hover:bg-[#9C1616] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BA1A1A] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
              <span>{busy ? "Deleting…" : "Delete Service"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------- customer details ----------------------------- */

/** Read-only details dialog for a registered customer (Manage Users). */
export function AdminUserDetailsModal({
  user,
  onClose,
}: {
  user: AdminUser;
  onClose: () => void;
}) {
  useDialogDismiss(onClose);

  const rows = [
    { label: "Phone", value: user.phone || "—" },
    { label: "Joined", value: formatRequestedDate(user.createdAt) },
    { label: "Appointments", value: String(user.appointmentCount) },
    { label: "Account Status", value: user.isBlocked ? "Blocked" : "Active" },
  ];

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close customer details"
        tabIndex={-1}
        className="absolute inset-0 cursor-default bg-[#231F1E]/50 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-user-details-title"
        className={`${dialogShell} max-w-md`}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#EAE2D8] px-6 py-4">
          <h2
            id="admin-user-details-title"
            className="font-heading text-[22px] font-semibold leading-[30px] text-[#231F1E]"
          >
            Customer Details
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customer details"
            className="rounded-full p-1.5 text-[#6E6561] transition-colors hover:bg-[#F3ECE3] hover:text-[#231F1E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-col gap-5 px-6 py-5">
          <div className="flex items-center gap-3">
            <span className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#C8A26A]/30 bg-[#FFEEDB] font-body text-sm font-semibold uppercase text-[#442C00]">
              {initialsOf(user.name)}
              {user.image ? (
                // eslint-disable-next-line @next/next/no-img-element -- external avatar URL
                <img
                  src={user.image}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              ) : null}
            </span>
            <div className="min-w-0">
              <p className="truncate font-body text-base font-semibold leading-6 text-[#231F1E]">
                {user.name || "Customer"}
              </p>
              <p className="truncate font-body text-sm leading-[21px] text-[#6E6561]">
                {user.email}
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {rows.map((row) => (
              <div key={row.label} className="flex flex-col gap-1">
                <dt className={labelClass}>{row.label}</dt>
                <dd className="font-body text-sm leading-[21px] text-[#231F1E] tabular-nums">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>

          <div
            className={`flex items-start gap-2 rounded-[12px] border px-3.5 py-3 ${
              user.isBlocked
                ? "border-[#BA1A1A]/25 bg-[#BA1A1A]/10 text-[#BA1A1A]"
                : "border-[#EAE2D8] bg-[#FAF7F2] text-[#6E6561]"
            }`}
          >
            <UserRound className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p className="font-body text-xs leading-4">
              {user.isBlocked
                ? "This customer is blocked and can't book new appointments."
                : "This customer can request appointments normally."}
            </p>
          </div>
        </div>

        <div className="flex justify-end border-t border-[#EAE2D8] px-6 py-4">
          <button type="button" onClick={onClose} className={outlineButton}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
