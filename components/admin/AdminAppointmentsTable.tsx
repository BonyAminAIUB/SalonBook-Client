"use client";

import { Eye, Loader2 } from "lucide-react";
import type { AdminAppointment } from "@/lib/api/admin";
import {
  formatAppointmentDate,
  formatPrice,
  formatRequestedDate,
} from "@/lib/dashboard/format";
import { PaymentBadge, StatusBadge } from "@/components/dashboard/AppointmentBadges";

type Props = {
  appointments: AdminAppointment[];
  onConfirm: (appointment: AdminAppointment) => void;
  onCancelRequest: (appointment: AdminAppointment) => void;
  onView: (appointment: AdminAppointment) => void;
  confirmingId: string | null;
};

const thClass =
  "whitespace-nowrap px-2.5 py-3 text-left font-body text-[11px] font-semibold uppercase leading-4 tracking-[0.4px] text-[#6E6561] first:pl-5 last:pr-5 last:text-right";

const tdClass = "px-2.5 py-3 align-middle";

const confirmButton =
  "inline-flex items-center justify-center gap-1 rounded-full bg-[#9D4E5A] px-3 py-1.5 font-body text-[12px] font-semibold leading-4 tracking-[0.4px] text-white transition-colors duration-150 hover:bg-[#823B46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70";

const cancelButton =
  "inline-flex items-center justify-center rounded-full border border-[#BA1A1A]/40 bg-white px-3 py-1.5 font-body text-[12px] font-semibold leading-4 tracking-[0.4px] text-[#BA1A1A] transition-colors duration-150 hover:bg-[#BA1A1A]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BA1A1A] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

const detailsButton =
  "inline-flex items-center justify-center gap-1 rounded-full border border-[#EAE2D8] bg-white px-2.5 py-1.5 font-body text-[12px] font-semibold leading-4 tracking-[0.4px] text-[#6E6561] transition-colors duration-150 hover:border-[#9D4E5A] hover:text-[#9D4E5A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

/**
 * Stitch Admin Dashboard appointments table.
 * Columns: Customer, Service, Date & Time, Message, Price, Status, Payment,
 * Requested, Actions. Confirm is pending-only; Cancel is pending/confirmed.
 */
export default function AdminAppointmentsTable({
  appointments,
  onConfirm,
  onCancelRequest,
  onView,
  confirmingId,
}: Props) {
  const actionBusy = confirmingId !== null;

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1040px] border-collapse text-left">
        <thead>
          <tr className="border-b border-[#EAE2D8] bg-[#FAF7F2]/60">
            <th scope="col" className={thClass}>
              Customer
            </th>
            <th scope="col" className={thClass}>
              Service
            </th>
            <th scope="col" className={thClass}>
              Date &amp; Time
            </th>
            <th scope="col" className={thClass}>
              Message
            </th>
            <th scope="col" className={thClass}>
              Price
            </th>
            <th scope="col" className={thClass}>
              Status
            </th>
            <th scope="col" className={thClass}>
              Payment
            </th>
            <th scope="col" className={thClass}>
              Requested
            </th>
            <th scope="col" className={thClass}>
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#EAE2D8]">
          {appointments.map((appointment) => {
            const customerName = appointment.customerName || "Customer";
            const serviceName = appointment.serviceName || "Salon appointment";
            const isPending = appointment.status === "pending";
            const isConfirmed = appointment.status === "confirmed";
            const canCancel = isPending || isConfirmed;
            const isConfirming = confirmingId === appointment.id;
            const notes = appointment.notes?.trim() ?? "";

            return (
              <tr
                key={appointment.id}
                className="transition-colors duration-150 hover:bg-[#FAF7F2]/60"
              >
                <td className={`${tdClass} pl-5`}>
                  <div className="max-w-[160px]">
                    <p className="truncate font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#231F1E]">
                      {customerName}
                    </p>
                    <p
                      className="truncate font-body text-[11px] leading-4 text-[#6E6561]"
                      title={appointment.customerEmail}
                    >
                      {appointment.customerEmail || "—"}
                    </p>
                  </div>
                </td>

                <td className={tdClass}>
                  <div className="max-w-[150px]">
                    <p
                      className="truncate font-body text-[13px] leading-[18px] text-[#231F1E]"
                      title={serviceName}
                    >
                      {serviceName}
                    </p>
                    <p className="truncate font-body text-[11px] leading-4 text-[#6E6561]">
                      {appointment.serviceCategory || "Salon service"}
                    </p>
                  </div>
                </td>

                <td className={`${tdClass} whitespace-nowrap`}>
                  <p className="font-body text-[13px] leading-[18px] text-[#231F1E] tabular-nums">
                    {formatAppointmentDate(appointment.appointmentDate)}
                  </p>
                  <p className="font-body text-[11px] leading-4 text-[#6E6561] tabular-nums">
                    {appointment.timeSlot}
                  </p>
                </td>

                <td className={tdClass}>
                  {notes ? (
                    <p
                      className="max-w-[120px] truncate font-body text-[13px] leading-[18px] text-[#6E6561]"
                      title={notes}
                    >
                      {notes}
                    </p>
                  ) : (
                    <span className="font-body text-[13px] leading-[18px] text-[#6E6561]">
                      —
                    </span>
                  )}
                </td>

                <td className={`${tdClass} whitespace-nowrap`}>
                  <span className="font-body text-[13px] font-semibold leading-[18px] text-[#231F1E] tabular-nums">
                    {formatPrice(appointment.price)}
                  </span>
                </td>

                <td className={`${tdClass} whitespace-nowrap`}>
                  <StatusBadge status={appointment.status} />
                </td>

                <td className={`${tdClass} whitespace-nowrap`}>
                  <PaymentBadge paymentStatus={appointment.paymentStatus} />
                </td>

                <td className={`${tdClass} whitespace-nowrap`}>
                  <span className="font-body text-[13px] leading-[18px] text-[#6E6561] tabular-nums">
                    {formatRequestedDate(appointment.createdAt)}
                  </span>
                </td>

                <td className={`${tdClass} whitespace-nowrap pr-5 text-right`}>
                  <div className="inline-flex items-center justify-end gap-1.5">
                    {isPending ? (
                      <button
                        type="button"
                        onClick={() => onConfirm(appointment)}
                        disabled={actionBusy}
                        aria-label={`Confirm appointment for ${customerName}`}
                        className={confirmButton}
                      >
                        {isConfirming ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        ) : null}
                        <span>{isConfirming ? "Confirming…" : "Confirm"}</span>
                      </button>
                    ) : null}

                    {canCancel ? (
                      <button
                        type="button"
                        onClick={() => onCancelRequest(appointment)}
                        disabled={actionBusy}
                        aria-label={`Cancel appointment for ${customerName}`}
                        className={cancelButton}
                      >
                        Cancel
                      </button>
                    ) : null}

                    <button
                      type="button"
                      onClick={() => onView(appointment)}
                      disabled={actionBusy}
                      aria-label={`View details for ${customerName}`}
                      className={detailsButton}
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Details</span>
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
