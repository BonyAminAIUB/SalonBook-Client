"use client";

import { Eye, Loader2 } from "lucide-react";
import type { CustomerAppointment } from "@/lib/api/appointments";
import {
  formatAppointmentDate,
  formatPrice,
  formatRequestedDate,
} from "@/lib/dashboard/format";
import { PaymentBadge, ServiceThumb, StatusBadge } from "./AppointmentBadges";

type Props = {
  appointments: CustomerAppointment[];
  onView: (appointment: CustomerAppointment) => void;
  onCancelRequest: (appointment: CustomerAppointment) => void;
  onPay: (appointment: CustomerAppointment) => void;
  payingId: string | null;
};

const thClass =
  "px-4 py-3.5 text-left font-body text-[12px] font-semibold uppercase leading-4 tracking-[0.4px] text-[#6E6561] first:pl-6 last:pr-6 last:text-right";

/**
 * Stitch Customer Dashboard appointments table.
 * Actions: Cancel (pending only), Pay Now (confirmed + unpaid only), Details (always).
 */
export default function AppointmentsTable({
  appointments,
  onView,
  onCancelRequest,
  onPay,
  payingId,
}: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[860px] border-collapse text-left">
        <thead>
          <tr className="border-b border-[#EAE2D8] bg-[#FAF7F2]/60">
            <th scope="col" className={thClass}>
              Service
            </th>
            <th scope="col" className={thClass}>
              Date &amp; Time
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
            const serviceName = appointment.serviceName || "Salon appointment";
            const isPending = appointment.status === "pending";
            const isPayable =
              appointment.status === "confirmed" && appointment.paymentStatus === "unpaid";
            const isPaying = payingId === appointment.id;
            const isBusy = payingId !== null;

            return (
              <tr
                key={appointment.id}
                className="transition-colors duration-150 hover:bg-[#FAF7F2]/60"
              >
                <td className="px-4 py-4 pl-6">
                  <div className="flex items-center gap-2">
                    <ServiceThumb src={appointment.serviceImage} alt={serviceName} />
                    <div className="min-w-0">
                      <p className="font-body text-base font-semibold leading-6 text-[#231F1E]">
                        {serviceName}
                      </p>
                      <p className="font-body text-[12px] leading-4 tracking-[0.4px] text-[#6E6561]">
                        {appointment.serviceCategory || "Salon service"}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="whitespace-nowrap px-4 py-4">
                  <p className="font-body text-sm leading-[21px] text-[#231F1E] tabular-nums">
                    {formatAppointmentDate(appointment.appointmentDate)}
                  </p>
                  <p className="font-body text-[12px] leading-4 tracking-[0.4px] text-[#6E6561] tabular-nums">
                    {appointment.timeSlot}
                  </p>
                </td>

                <td className="whitespace-nowrap px-4 py-4">
                  <span className="font-body text-base font-semibold leading-6 text-[#231F1E] tabular-nums">
                    {formatPrice(appointment.price)}
                  </span>
                </td>

                <td className="whitespace-nowrap px-4 py-4">
                  <StatusBadge status={appointment.status} />
                </td>

                <td className="whitespace-nowrap px-4 py-4">
                  <PaymentBadge paymentStatus={appointment.paymentStatus} />
                </td>

                <td className="whitespace-nowrap px-4 py-4">
                  <span className="font-body text-sm leading-[21px] text-[#6E6561] tabular-nums">
                    {formatRequestedDate(appointment.createdAt)}
                  </span>
                </td>

                <td className="whitespace-nowrap px-4 py-4 pr-6 text-right">
                  <div className="inline-flex items-center justify-end gap-2">
                    {isPending ? (
                      <button
                        type="button"
                        onClick={() => onCancelRequest(appointment)}
                        aria-label={`Cancel ${serviceName}`}
                        className="inline-flex items-center justify-center rounded-full border border-[#BA1A1A]/40 bg-white px-4 py-1.5 font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#BA1A1A] transition-colors duration-150 hover:bg-[#BA1A1A]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BA1A1A] focus-visible:ring-offset-2"
                      >
                        Cancel
                      </button>
                    ) : null}

                    {isPayable ? (
                      <button
                        type="button"
                        onClick={() => onPay(appointment)}
                        disabled={isBusy}
                        aria-label={`Pay now for ${serviceName}`}
                        className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#9D4E5A] px-4 py-1.5 font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-white transition-colors duration-150 hover:bg-[#823B46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
                      >
                        {isPaying ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        ) : null}
                        <span>{isPaying ? "Redirecting…" : "Pay Now"}</span>
                      </button>
                    ) : null}

                    <button
                      type="button"
                      onClick={() => onView(appointment)}
                      aria-label={`View details for ${serviceName}`}
                      className="inline-flex items-center justify-center gap-1 rounded-full border border-[#EAE2D8] bg-white px-3 py-1.5 font-body text-[12px] font-semibold leading-4 tracking-[0.4px] text-[#6E6561] transition-colors duration-150 hover:border-[#9D4E5A] hover:text-[#9D4E5A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2"
                    >
                      <Eye className="h-4 w-4" aria-hidden="true" />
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
