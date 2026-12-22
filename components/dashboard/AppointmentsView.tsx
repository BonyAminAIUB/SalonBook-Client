"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import AuthToast, { type ToastMessage } from "@/components/auth/AuthToast";
import AppointmentsTable from "./AppointmentsTable";
import { AppointmentDetailsModal, CancelAppointmentDialog } from "./AppointmentModals";
import { DashboardErrorState, EmptyAppointmentsState } from "./DashboardStates";
import { AppointmentsTableSkeleton } from "./DashboardSkeleton";
import { useCustomerAppointments } from "./useCustomerAppointments";
import { useAppointmentActions } from "./useAppointmentActions";

type Filter = "all" | "pending" | "confirmed" | "cancelled";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "cancelled", label: "Cancelled" },
];

function checkoutToast(checkout: string | null): ToastMessage {
  if (checkout === "success") {
    return {
      type: "success",
      message: "Payment completed! Thank you for your booking.",
    };
  }
  if (checkout === "cancelled") {
    return {
      type: "warning",
      message: "Checkout was cancelled. You can pay for your appointment whenever you're ready.",
    };
  }
  return null;
}

/** Customer Dashboard → My Appointments: full list, filters, cancel and pay actions. */
export default function AppointmentsView() {
  const searchParams = useSearchParams();
  const checkout = searchParams.get("checkout");
  const initialToast = useMemo(() => checkoutToast(checkout), [checkout]);

  const { appointments, loading, error, requiresSignIn, refresh, replaceAppointment } =
    useCustomerAppointments();
  const actions = useAppointmentActions({ replaceAppointment, refresh, initialToast });
  const [filter, setFilter] = useState<Filter>("all");

  const filtered = useMemo(
    () =>
      filter === "all"
        ? appointments
        : appointments.filter((appointment) => appointment.status === filter),
    [appointments, filter]
  );

  const activeFilterLabel = FILTERS.find((item) => item.value === filter)?.label ?? "All";

  return (
    <>
      {/* Top bar */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1">
          <h1 className="font-heading text-[28px] font-semibold leading-9 text-balance text-[#231F1E] md:text-[36px] md:leading-[44px]">
            My Appointments
          </h1>
          <p className="font-body text-base leading-6 text-[#6E6561]">
            Review your booking requests, cancel pending ones, and complete payment for confirmed
            visits.
          </p>
        </div>

        <Link
          href="/services"
          className="inline-flex shrink-0 items-center justify-center gap-1 self-start rounded-full border border-[#9D4E5A] bg-white px-6 py-2.5 font-body text-[15px] font-semibold leading-5 tracking-[0.1px] text-[#9D4E5A] transition-colors duration-150 hover:bg-[#9D4E5A] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2 sm:self-auto"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Book New Service</span>
        </Link>
      </div>

      {loading ? (
        <AppointmentsTableSkeleton rows={5} />
      ) : error ? (
        <DashboardErrorState
          message={error}
          onRetry={refresh}
          requiresSignIn={requiresSignIn}
          signInCallback="/dashboard/appointments"
        />
      ) : (
        <section
          aria-labelledby="appointments-heading"
          className="overflow-hidden rounded-[16px] border border-[#EAE2D8] bg-white shadow-sm"
        >
          {/* Card header: title + status filter pills */}
          <div className="flex flex-col justify-between gap-4 border-b border-[#EAE2D8] p-6 md:flex-row md:items-center">
            <h2
              id="appointments-heading"
              className="font-heading text-[22px] font-semibold leading-[30px] text-[#231F1E]"
            >
              Appointment Requests
            </h2>

            <div
              role="group"
              aria-label="Filter appointments by status"
              className="flex flex-wrap items-center gap-1"
            >
              {FILTERS.map((item) => {
                const active = filter === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(item.value)}
                    className={`rounded-full px-3.5 py-1.5 font-body text-[12px] font-semibold leading-4 tracking-[0.4px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2 ${
                      active
                        ? "bg-[#9D4E5A] text-white"
                        : "border border-[#EAE2D8] bg-[#FAF7F2] text-[#6E6561] hover:border-[#9D4E5A] hover:text-[#9D4E5A]"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {appointments.length === 0 ? (
            <EmptyAppointmentsState
              title="No appointments yet"
              message="Book your first salon service to see and track your appointment requests here."
            >
              <Link
                href="/services"
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#9D4E5A] px-5 py-2.5 font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-white transition-colors duration-150 hover:bg-[#823B46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Book New Service</span>
              </Link>
            </EmptyAppointmentsState>
          ) : filtered.length === 0 ? (
            <EmptyAppointmentsState
              title={`No ${activeFilterLabel.toLowerCase()} appointments`}
              message="You don't have any appointment requests with this status right now."
            >
              <button
                type="button"
                onClick={() => setFilter("all")}
                className="inline-flex items-center justify-center rounded-full border border-[#9D4E5A] bg-white px-5 py-2.5 font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#9D4E5A] transition-colors duration-150 hover:bg-[#9D4E5A] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2"
              >
                Show All Appointments
              </button>
            </EmptyAppointmentsState>
          ) : (
            <AppointmentsTable
              appointments={filtered}
              onView={actions.openDetails}
              onCancelRequest={actions.requestCancel}
              onPay={actions.handlePay}
              payingId={actions.payingId}
            />
          )}
        </section>
      )}

      {actions.details ? (
        <AppointmentDetailsModal
          appointment={actions.details}
          onClose={actions.closeDetails}
        />
      ) : null}
      {actions.cancelTarget ? (
        <CancelAppointmentDialog
          appointment={actions.cancelTarget}
          busy={actions.cancelling}
          onClose={actions.dismissCancel}
          onConfirm={actions.confirmCancel}
        />
      ) : null}
      <AuthToast toast={actions.toast} onDismiss={actions.dismissToast} />
    </>
  );
}
