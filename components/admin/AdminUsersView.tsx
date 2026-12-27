"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Eye,
  Loader2,
  ShieldCheck,
  ShieldAlert,
  UserCheck,
  UserX,
  Users,
} from "lucide-react";
import AuthToast, { type ToastMessage } from "@/components/auth/AuthToast";
import { ApiError } from "@/lib/api/http";
import {
  fetchAdminUsers,
  setAdminUserBlocked,
  type AdminUser,
} from "@/lib/api/admin";
import { redirectIfAdminAuthError } from "@/lib/admin/auth-redirect";
import { formatRequestedDate, initialsOf } from "@/lib/dashboard/format";
import { useAdminResource } from "./useAdminResource";
import { AdminUserDetailsModal } from "./AdminModals";
import { AdminEmptyState, AdminErrorState } from "./AdminStates";
import { AdminTableSkeleton } from "./AdminSkeletons";

const thClass =
  "whitespace-nowrap px-3 py-3 text-left font-body text-[11px] font-semibold uppercase leading-4 tracking-[0.4px] text-[#6E6561] first:pl-5 last:pr-5 last:text-right";
const tdClass = "px-3 py-3 align-middle";

function UserStatusBadge({ blocked }: { blocked: boolean }) {
  if (blocked) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-[#BA1A1A]/25 bg-[#BA1A1A]/10 px-3 py-1 font-body text-[12px] font-semibold leading-4 tracking-[0.4px] text-[#BA1A1A]">
        Blocked
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-[#206B41]/25 bg-[#206B41]/15 px-3 py-1 font-body text-[12px] font-semibold leading-4 tracking-[0.4px] text-[#206B41]">
      Active
    </span>
  );
}

function CustomerAvatar({ user }: { user: AdminUser }) {
  const [failed, setFailed] = useState(false);

  return (
    <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#C8A26A]/30 bg-[#FFEEDB] font-body text-xs font-semibold uppercase text-[#442C00]">
      {initialsOf(user.name)}
      {user.image && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element -- external avatar URL (ImgBB / Google)
        <img
          src={user.image}
          alt=""
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : null}
    </span>
  );
}

/** Admin Dashboard → Manage Users: registered customers + block/unblock toggle. */
export default function AdminUsersView() {
  const router = useRouter();
  const { data: users, loading, error, requiresSignIn, requiresAdmin, refresh, updateData } =
    useAdminResource(fetchAdminUsers);

  const [toast, setToast] = useState<ToastMessage>(null);
  const dismissToast = useCallback(() => setToast(null), []);

  const [details, setDetails] = useState<AdminUser | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const replaceUser = useCallback(
    (updated: AdminUser) => {
      updateData((previous) =>
        previous ? previous.map((item) => (item.id === updated.id ? updated : item)) : previous
      );
    },
    [updateData]
  );

  const handleToggleBlock = useCallback(
    async (user: AdminUser) => {
      if (togglingId) return;
      const nextBlocked = !user.isBlocked;
      setTogglingId(user.id);

      try {
        const updated = await setAdminUserBlocked(user.id, nextBlocked);
        replaceUser({ ...updated, appointmentCount: user.appointmentCount });
        setToast({
          type: "success",
          message: nextBlocked
            ? `${updated.name || "Customer"} has been blocked and can no longer book appointments.`
            : `${updated.name || "Customer"} has been unblocked and can book appointments again.`,
        });
      } catch (err) {
        if (redirectIfAdminAuthError(err, router)) return;
        setToast({
          type: "error",
          message:
            err instanceof ApiError
              ? err.message
              : "We couldn't update this customer's account. Please try again.",
        });
        if (err instanceof ApiError && err.code === "NOT_FOUND") refresh();
      } finally {
        setTogglingId(null);
      }
    },
    [refresh, replaceUser, router, togglingId]
  );

  return (
    <>
      {/* Top bar */}
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-[28px] font-semibold leading-9 text-balance text-[#231F1E] md:text-[36px] md:leading-[44px]">
          Manage Users
        </h1>
        <p className="font-body text-base leading-6 text-[#6E6561]">
          Browse registered customer accounts, review their details, and block or unblock booking
          access.
        </p>
      </div>

      {loading ? (
        <AdminTableSkeleton rows={5} columns={6} />
      ) : error ? (
        <AdminErrorState
          message={error}
          onRetry={refresh}
          requiresSignIn={requiresSignIn}
          requiresAdmin={requiresAdmin}
          signInCallback="/admin/users"
        />
      ) : (
        <section
          aria-labelledby="manage-users-heading"
          className="overflow-hidden rounded-[16px] border border-[#EAE2D8] bg-white shadow-sm"
        >
          <div className="flex flex-col justify-between gap-2 border-b border-[#EAE2D8] p-6 sm:flex-row sm:items-center">
            <h2
              id="manage-users-heading"
              className="font-heading text-[22px] font-semibold leading-[30px] text-[#231F1E]"
            >
              Registered Customers
            </h2>
            {users ? (
              <span className="font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#6E6561] tabular-nums">
                {users.length} {users.length === 1 ? "customer" : "customers"}
              </span>
            ) : null}
          </div>

          {!users || users.length === 0 ? (
            <AdminEmptyState
              title="No customers yet"
              message="New customer accounts will appear here after they sign up for SalonBook."
              icon={<Users className="h-7 w-7" aria-hidden="true" />}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#EAE2D8] bg-[#FAF7F2]/60">
                    <th scope="col" className={thClass}>
                      Customer
                    </th>
                    <th scope="col" className={thClass}>
                      Phone
                    </th>
                    <th scope="col" className={thClass}>
                      Joined
                    </th>
                    <th scope="col" className={thClass}>
                      Appointments
                    </th>
                    <th scope="col" className={thClass}>
                      Status
                    </th>
                    <th scope="col" className={thClass}>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE2D8]">
                  {users.map((user) => {
                    const name = user.name || "Customer";
                    const isToggling = togglingId === user.id;
                    return (
                      <tr
                        key={user.id}
                        className="transition-colors duration-150 hover:bg-[#FAF7F2]/60"
                      >
                        <td className={`${tdClass} pl-5`}>
                          <div className="flex items-center gap-3">
                            <CustomerAvatar user={user} />
                            <div className="min-w-0 max-w-[220px]">
                              <p
                                className="truncate font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#231F1E]"
                                title={name}
                              >
                                {name}
                              </p>
                              <p
                                className="truncate font-body text-[11px] leading-4 text-[#6E6561]"
                                title={user.email}
                              >
                                {user.email || "—"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className={`${tdClass} whitespace-nowrap`}>
                          <span className="font-body text-[13px] leading-[18px] text-[#6E6561] tabular-nums">
                            {user.phone || "—"}
                          </span>
                        </td>

                        <td className={`${tdClass} whitespace-nowrap`}>
                          <span className="font-body text-[13px] leading-[18px] text-[#6E6561] tabular-nums">
                            {formatRequestedDate(user.createdAt)}
                          </span>
                        </td>

                        <td className={`${tdClass} whitespace-nowrap`}>
                          <span className="font-body text-[13px] font-semibold leading-[18px] text-[#231F1E] tabular-nums">
                            {user.appointmentCount}
                          </span>
                        </td>

                        <td className={`${tdClass} whitespace-nowrap`}>
                          <UserStatusBadge blocked={user.isBlocked} />
                        </td>

                        <td className={`${tdClass} whitespace-nowrap pr-5 text-right`}>
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setDetails(user)}
                              disabled={togglingId !== null}
                              aria-label={`View details for ${name}`}
                              className="inline-flex items-center justify-center gap-1 rounded-full border border-[#EAE2D8] bg-white px-2.5 py-1.5 font-body text-[12px] font-semibold leading-4 tracking-[0.4px] text-[#6E6561] transition-colors duration-150 hover:border-[#9D4E5A] hover:text-[#9D4E5A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Details</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleToggleBlock(user)}
                              disabled={togglingId !== null}
                              aria-label={`${user.isBlocked ? "Unblock" : "Block"} ${name}`}
                              className={`inline-flex items-center justify-center gap-1 rounded-full px-3 py-1.5 font-body text-[12px] font-semibold leading-4 tracking-[0.4px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
                                user.isBlocked
                                  ? "border border-[#206B41]/40 bg-white text-[#206B41] hover:bg-[#206B41]/10 focus-visible:ring-[#206B41]"
                                  : "border border-[#BA1A1A]/40 bg-white text-[#BA1A1A] hover:bg-[#BA1A1A]/10 focus-visible:ring-[#BA1A1A]"
                              }`}
                            >
                              {isToggling ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                              ) : user.isBlocked ? (
                                <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <UserX className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                              <span>
                                {isToggling
                                  ? user.isBlocked
                                    ? "Unblocking…"
                                    : "Blocking…"
                                  : user.isBlocked
                                    ? "Unblock"
                                    : "Block"}
                              </span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Subtle legend for the admin */}
          <div className="flex flex-wrap items-center gap-4 border-t border-[#EAE2D8] bg-[#FAF7F2]/60 px-6 py-3">
            <span className="inline-flex items-center gap-1.5 font-body text-xs leading-4 text-[#6E6561]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#206B41]" aria-hidden="true" />
              Active customers can request appointments normally.
            </span>
            <span className="inline-flex items-center gap-1.5 font-body text-xs leading-4 text-[#6E6561]">
              <ShieldAlert className="h-3.5 w-3.5 text-[#BA1A1A]" aria-hidden="true" />
              Blocked customers can&apos;t book new appointments.
            </span>
          </div>
        </section>
      )}

      {details ? (
        <AdminUserDetailsModal user={details} onClose={() => setDetails(null)} />
      ) : null}

      <AuthToast toast={toast} onDismiss={dismissToast} />
    </>
  );
}
