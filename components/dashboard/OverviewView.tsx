"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Plus,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import AuthToast from "@/components/auth/AuthToast";
import { useDashboardUser } from "./DashboardShell";
import { useCustomerAppointments } from "./useCustomerAppointments";
import { useAppointmentActions } from "./useAppointmentActions";
import AppointmentsTable from "./AppointmentsTable";
import { AppointmentDetailsModal, CancelAppointmentDialog } from "./AppointmentModals";
import { DashboardErrorState, EmptyAppointmentsState } from "./DashboardStates";
import { AppointmentsTableSkeleton, StatsSkeleton } from "./DashboardSkeleton";
import { firstNameOf } from "@/lib/dashboard/format";

type StatKey = "total" | "pending" | "confirmed" | "cancelled";

const STAT_META: {
  key: StatKey;
  label: string;
  icon: LucideIcon;
  iconWrap: string;
}[] = [
  {
    key: "total",
    label: "Total Requests",
    icon: CalendarDays,
    iconWrap: "bg-[#F3ECE3] text-[#9D4E5A]",
  },
  {
    key: "pending",
    label: "Pending",
    icon: Clock,
    iconWrap: "bg-[#FFEEDB] text-[#785928]",
  },
  {
    key: "confirmed",
    label: "Confirmed",
    icon: CheckCircle2,
    iconWrap: "bg-[#206B41]/10 text-[#206B41]",
  },
  {
    key: "cancelled",
    label: "Cancelled",
    icon: XCircle,
    iconWrap: "bg-[#BA1A1A]/10 text-[#BA1A1A]",
  },
];

const PREVIEW_LIMIT = 5;

/** Customer Dashboard → Overview: dynamic stats + recent appointments preview. */
export default function OverviewView() {
  const user = useDashboardUser();
  const { appointments, loading, error, requiresSignIn, refresh, replaceAppointment } =
    useCustomerAppointments();
  const actions = useAppointmentActions({ replaceAppointment, refresh });

  const counts: Record<StatKey, number> = {
    total: appointments.length,
    pending: appointments.filter((item) => item.status === "pending").length,
    confirmed: appointments.filter((item) => item.status === "confirmed").length,
    cancelled: appointments.filter((item) => item.status === "cancelled").length,
  };

  const recent = appointments.slice(0, PREVIEW_LIMIT);

  return (
    <>
      {/* Top bar */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1">
          <h1 className="font-heading text-[28px] font-semibold leading-9 text-balance text-[#231F1E] md:text-[36px] md:leading-[44px]">
            Welcome back, {firstNameOf(user.name)}
          </h1>
          <p className="font-body text-base leading-6 text-[#6E6561]">
            Track your appointment requests, confirmations, and payments.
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
        <>
          <StatsSkeleton />
          <AppointmentsTableSkeleton rows={4} />
        </>
      ) : error ? (
        <DashboardErrorState
          message={error}
          onRetry={refresh}
          requiresSignIn={requiresSignIn}
          signInCallback="/dashboard"
        />
      ) : (
        <>
          {/* Statistics cards */}
          <section
            aria-label="Appointment Statistics"
            className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 xl:grid-cols-4"
          >
            {STAT_META.map((stat) => {
              const Icon = stat.icon;
              return (
                <article
                  key={stat.key}
                  className="flex flex-col justify-between gap-4 rounded-[16px] border border-[#EAE2D8] bg-white p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#6E6561]">
                      {stat.label}
                    </span>
                    <span
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-full ${stat.iconWrap}`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>
                  <p className="font-body text-[28px] font-semibold leading-9 text-[#231F1E] tabular-nums">
                    {counts[stat.key]}
                  </p>
                </article>
              );
            })}
          </section>

          {/* Recent appointments preview */}
          <section
            aria-labelledby="recent-appointments-heading"
            className="overflow-hidden rounded-[16px] border border-[#EAE2D8] bg-white shadow-sm"
          >
            <div className="flex flex-col justify-between gap-4 border-b border-[#EAE2D8] p-6 md:flex-row md:items-center">
              <h2
                id="recent-appointments-heading"
                className="font-heading text-[22px] font-semibold leading-[30px] text-[#231F1E]"
              >
                Recent Appointments
              </h2>
              <Link
                href="/dashboard/appointments"
                className="inline-flex items-center gap-1 self-start font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#9D4E5A] transition-colors duration-150 hover:text-[#823B46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2 md:self-auto"
              >
                <span>View All</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {recent.length === 0 ? (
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
            ) : (
              <AppointmentsTable
                appointments={recent}
                onView={actions.openDetails}
                onCancelRequest={actions.requestCancel}
                onPay={actions.handlePay}
                payingId={actions.payingId}
              />
            )}
          </section>
        </>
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
