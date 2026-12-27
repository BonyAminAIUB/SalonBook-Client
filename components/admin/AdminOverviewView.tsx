"use client";

import { useCallback } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  CirclePlus,
  Clock,
  CreditCard,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react";
import AuthToast from "@/components/auth/AuthToast";
import {
  fetchAdminAppointments,
  fetchAdminStats,
  type AdminAppointment,
  type AdminStats,
} from "@/lib/api/admin";
import { firstNameOf } from "@/lib/dashboard/format";
import { useAdminUser } from "./AdminShell";
import { useAdminResource } from "./useAdminResource";
import { useAdminAppointmentActions } from "./useAdminAppointmentActions";
import AdminAppointmentsTable from "./AdminAppointmentsTable";
import {
  AdminAppointmentDetailsModal,
  AdminCancelAppointmentDialog,
} from "./AdminModals";
import { AdminEmptyState, AdminErrorState } from "./AdminStates";
import { AdminStatsSkeleton, AdminTableSkeleton } from "./AdminSkeletons";

type StatKey = keyof AdminStats;

const STAT_META: {
  key: StatKey;
  label: string;
  icon: LucideIcon;
  iconWrap: string;
}[] = [
  {
    key: "registeredCustomers",
    label: "Registered Customers",
    icon: Users,
    iconWrap: "bg-[#F3ECE3] text-[#9D4E5A]",
  },
  {
    key: "activeServices",
    label: "Active Services",
    icon: Sparkles,
    iconWrap: "bg-[#FFEEDB] text-[#785928]",
  },
  {
    key: "totalRequests",
    label: "Total Requests",
    icon: CalendarDays,
    iconWrap: "bg-[#FFECED] text-[#9D4E5A]",
  },
  {
    key: "pendingAppointments",
    label: "Pending Appointments",
    icon: Clock,
    iconWrap: "bg-[#FFEEDB] text-[#785928]",
  },
  {
    key: "confirmedAppointments",
    label: "Confirmed Appointments",
    icon: CheckCircle2,
    iconWrap: "bg-[#206B41]/10 text-[#206B41]",
  },
  {
    key: "successfulPayments",
    label: "Successful Payments",
    icon: CreditCard,
    iconWrap: "bg-[#206B41]/10 text-[#206B41]",
  },
];

const PREVIEW_LIMIT = 5;

/** Admin Dashboard → Overview: 6 live KPI cards + recent appointments preview. */
export default function AdminOverviewView() {
  const user = useAdminUser();

  const {
    data: stats,
    loading: statsLoading,
    error: statsError,
    requiresSignIn: statsRequiresSignIn,
    requiresAdmin: statsRequiresAdmin,
    refresh: refreshStats,
  } = useAdminResource(fetchAdminStats);

  const {
    data: appointments,
    loading: appointmentsLoading,
    error: appointmentsError,
    requiresSignIn: appointmentsRequiresSignIn,
    requiresAdmin: appointmentsRequiresAdmin,
    refresh: refreshAppointments,
    updateData: updateAppointments,
  } = useAdminResource(fetchAdminAppointments);

  const replaceAppointment = useCallback(
    (updated: AdminAppointment) => {
      updateAppointments((previous) =>
        previous
          ? previous.map((item) => (item.id === updated.id ? updated : item))
          : previous
      );
      // Confirm/cancel changes pending/confirmed counts, so refresh the KPIs too.
      refreshStats();
    },
    [refreshStats, updateAppointments]
  );

  const actions = useAdminAppointmentActions({
    onUpdate: replaceAppointment,
    refresh: refreshAppointments,
  });

  const loading = statsLoading || appointmentsLoading;
  const error = statsError || appointmentsError;
  const requiresSignIn = statsRequiresSignIn || appointmentsRequiresSignIn;
  const requiresAdmin = statsRequiresAdmin || appointmentsRequiresAdmin;

  const retry = useCallback(() => {
    refreshStats();
    refreshAppointments();
  }, [refreshAppointments, refreshStats]);

  const recent = appointments ? appointments.slice(0, PREVIEW_LIMIT) : [];

  return (
    <>
      {/* Top bar */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1">
          <h1 className="font-heading text-[28px] font-semibold leading-9 text-balance text-[#231F1E] md:text-[36px] md:leading-[44px]">
            Admin Overview
          </h1>
          <p className="font-body text-base leading-6 text-[#6E6561]">
            Welcome back, {firstNameOf(user.name, "Admin")}. Monitor customers, services,
            appointments, and payments at a glance.
          </p>
        </div>

        <Link
          href="/admin/services/add"
          className="inline-flex shrink-0 items-center justify-center gap-1.5 self-start rounded-full border border-[#9D4E5A] bg-white px-6 py-2.5 font-body text-[15px] font-semibold leading-5 tracking-[0.1px] text-[#9D4E5A] transition-colors duration-150 hover:bg-[#9D4E5A] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2 sm:self-auto"
        >
          <CirclePlus className="h-4 w-4" aria-hidden="true" />
          <span>Add Service</span>
        </Link>
      </div>

      {loading ? (
        <>
          <AdminStatsSkeleton count={6} />
          <AdminTableSkeleton rows={4} columns={8} />
        </>
      ) : error ? (
        <AdminErrorState
          message={error}
          onRetry={retry}
          requiresSignIn={requiresSignIn}
          requiresAdmin={requiresAdmin}
          signInCallback="/admin/dashboard"
        />
      ) : stats && appointments ? (
        <>
          {/* KPI cards */}
          <section
            aria-label="Dashboard Statistics"
            className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3"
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
                      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${stat.iconWrap}`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>
                  <p className="font-body text-[28px] font-semibold leading-9 text-[#231F1E] tabular-nums">
                    {stats[stat.key]}
                  </p>
                </article>
              );
            })}
          </section>

          {/* Recent appointments preview */}
          <section
            aria-labelledby="admin-recent-appointments-heading"
            className="overflow-hidden rounded-[16px] border border-[#EAE2D8] bg-white shadow-sm"
          >
            <div className="flex flex-col justify-between gap-4 border-b border-[#EAE2D8] p-6 md:flex-row md:items-center">
              <h2
                id="admin-recent-appointments-heading"
                className="font-heading text-[22px] font-semibold leading-[30px] text-[#231F1E]"
              >
                Recent Appointments
              </h2>
              <Link
                href="/admin/appointments"
                className="inline-flex items-center gap-1 self-start font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#9D4E5A] transition-colors duration-150 hover:text-[#823B46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2 md:self-auto"
              >
                <span>View All</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {recent.length === 0 ? (
              <AdminEmptyState
                title="No appointments yet"
                message="New customer appointment requests will appear here as soon as they're submitted."
              >
                <Link
                  href="/admin/appointments"
                  className="inline-flex items-center justify-center rounded-full border border-[#9D4E5A] bg-white px-5 py-2.5 font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#9D4E5A] transition-colors duration-150 hover:bg-[#9D4E5A] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2"
                >
                  Manage Appointments
                </Link>
              </AdminEmptyState>
            ) : (
              <AdminAppointmentsTable
                appointments={recent}
                onConfirm={actions.handleConfirm}
                onCancelRequest={actions.requestCancel}
                onView={actions.openDetails}
                confirmingId={actions.confirmingId}
              />
            )}
          </section>
        </>
      ) : (
        <AdminErrorState
          message="We couldn't load this page. Please try again."
          onRetry={retry}
          signInCallback="/admin/dashboard"
        />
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
