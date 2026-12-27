"use client";

import { useCallback, useMemo, useState } from "react";
import AuthToast from "@/components/auth/AuthToast";
import { fetchAdminAppointments, type AdminAppointment } from "@/lib/api/admin";
import { useAdminResource } from "./useAdminResource";
import { useAdminAppointmentActions } from "./useAdminAppointmentActions";
import AdminAppointmentsTable from "./AdminAppointmentsTable";
import {
  AdminAppointmentDetailsModal,
  AdminCancelAppointmentDialog,
} from "./AdminModals";
import { AdminEmptyState, AdminErrorState } from "./AdminStates";
import { AdminTableSkeleton } from "./AdminSkeletons";

type Filter = "all" | "pending" | "confirmed" | "cancelled";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "cancelled", label: "Cancelled" },
];

/** Admin Dashboard → Manage Appointments: all requests, confirm/cancel/details. */
export default function AdminAppointmentsView() {
  const {
    data: appointments,
    loading,
    error,
    requiresSignIn,
    requiresAdmin,
    refresh,
    updateData,
  } = useAdminResource(fetchAdminAppointments);

  const [filter, setFilter] = useState<Filter>("all");

  const replaceAppointment = useCallback(
    (updated: AdminAppointment) => {
      updateData((previous) =>
        previous
          ? previous.map((item) => (item.id === updated.id ? updated : item))
          : previous
      );
    },
    [updateData]
  );

  const actions = useAdminAppointmentActions({
    onUpdate: replaceAppointment,
    refresh,
  });

  const filtered = useMemo(() => {
    const list = appointments ?? [];
    return filter === "all" ? list : list.filter((appointment) => appointment.status === filter);
  }, [appointments, filter]);

  const hasAppointments = (appointments?.length ?? 0) > 0;

  const activeFilterLabel = FILTERS.find((item) => item.value === filter)?.label ?? "All";

  return (
    <>
      {/* Top bar */}
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-[28px] font-semibold leading-9 text-balance text-[#231F1E] md:text-[36px] md:leading-[44px]">
          Manage Appointments
        </h1>
        <p className="font-body text-base leading-6 text-[#6E6561]">
          Review every customer booking request, confirm pending appointments, cancel bookings, and
          inspect full details.
        </p>
      </div>

      {loading ? (
        <AdminTableSkeleton rows={5} columns={8} />
      ) : error ? (
        <AdminErrorState
          message={error}
          onRetry={refresh}
          requiresSignIn={requiresSignIn}
          requiresAdmin={requiresAdmin}
          signInCallback="/admin/appointments"
        />
      ) : (
        <section
          aria-labelledby="admin-appointments-heading"
          className="overflow-hidden rounded-[16px] border border-[#EAE2D8] bg-white shadow-sm"
        >
          {/* Card header: title + status filter pills */}
          <div className="flex flex-col justify-between gap-4 border-b border-[#EAE2D8] p-6 md:flex-row md:items-center">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="admin-appointments-heading"
                className="font-heading text-[22px] font-semibold leading-[30px] text-[#231F1E]"
              >
                Appointment Requests
              </h2>
              {appointments ? (
                <span className="rounded-full border border-[#EAE2D8] bg-[#F3ECE3] px-2.5 py-0.5 font-body text-[12px] font-semibold leading-4 tracking-[0.4px] text-[#6E6561] tabular-nums">
                  {appointments.length}
                </span>
              ) : null}
            </div>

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

          {!hasAppointments ? (
            <AdminEmptyState
              title="No appointments yet"
              message="When customers request appointments, they'll show up here for you to confirm or cancel."
            />
          ) : filtered.length === 0 ? (
            <AdminEmptyState
              title={`No ${activeFilterLabel.toLowerCase()} appointments`}
              message={`There are no ${activeFilterLabel.toLowerCase()} appointment requests right now.`}
            >
              <button
                type="button"
                onClick={() => setFilter("all")}
                className="inline-flex items-center justify-center rounded-full border border-[#9D4E5A] bg-white px-5 py-2.5 font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#9D4E5A] transition-colors duration-150 hover:bg-[#9D4E5A] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2"
              >
                Show All Appointments
              </button>
            </AdminEmptyState>
          ) : (
            <AdminAppointmentsTable
              appointments={filtered}
              onConfirm={actions.handleConfirm}
              onCancelRequest={actions.requestCancel}
              onView={actions.openDetails}
              confirmingId={actions.confirmingId}
            />
          )}
        </section>
      )}

      {actions.details ? (
        <AdminAppointmentDetailsModal
          appointment={actions.details}
          onClose={actions.closeDetails}
        />
      ) : null}
      {actions.cancelTarget ? (
        <AdminCancelAppointmentDialog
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
