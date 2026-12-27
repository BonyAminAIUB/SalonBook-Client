"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CirclePlus,
  Loader2,
  Pencil,
  Power,
  PowerOff,
  Sparkles,
  Trash2,
} from "lucide-react";
import AuthToast, { type ToastMessage } from "@/components/auth/AuthToast";
import { ServiceThumb } from "@/components/dashboard/AppointmentBadges";
import { ApiError } from "@/lib/api/http";
import {
  deleteAdminService,
  fetchAdminServices,
  setAdminServiceStatus,
  type AdminServiceInput,
} from "@/lib/api/admin";
import { redirectIfAdminAuthError } from "@/lib/admin/auth-redirect";
import { formatPrice } from "@/lib/dashboard/format";
import type { Service } from "@/lib/data/services";
import { useAdminResource } from "./useAdminResource";
import { DeleteServiceDialog } from "./AdminModals";
import { AdminEmptyState, AdminErrorState } from "./AdminStates";
import { AdminTableSkeleton } from "./AdminSkeletons";

const thClass =
  "whitespace-nowrap px-3 py-3 text-left font-body text-[11px] font-semibold uppercase leading-4 tracking-[0.4px] text-[#6E6561] first:pl-5 last:pr-5 last:text-right";

const tdClass = "px-3 py-3 align-middle";

function ServiceStatusBadge({ status }: { status: Service["status"] }) {
  if (status === "active") {
    return (
      <span className="inline-flex items-center rounded-full border border-[#206B41]/25 bg-[#206B41]/10 px-3 py-1 font-body text-[12px] font-semibold leading-4 tracking-[0.4px] text-[#206B41]">
        Active
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-[#EAE2D8] bg-[#F3ECE3] px-3 py-1 font-body text-[12px] font-semibold leading-4 tracking-[0.4px] text-[#6E6561]">
      Inactive
    </span>
  );
}

function initialToastFromQuery(created: boolean, updated: boolean): ToastMessage {
  if (created) return { type: "success", message: "Service created successfully." };
  if (updated) return { type: "success", message: "Service updated successfully." };
  return null;
}

/** Admin Dashboard → Manage Services: list all services with edit/delete/status toggle. */
export default function AdminServicesView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: services, loading, error, requiresSignIn, requiresAdmin, refresh, updateData } =
    useAdminResource(fetchAdminServices);

  const [toast, setToast] = useState<ToastMessage>(() =>
    initialToastFromQuery(
      searchParams.get("created") === "1",
      searchParams.get("updated") === "1"
    )
  );
  const dismissToast = useCallback(() => setToast(null), []);

  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const replaceService = useCallback(
    (updated: Service) => {
      updateData((previous) =>
        previous ? previous.map((item) => (item.id === updated.id ? updated : item)) : previous
      );
    },
    [updateData]
  );

  const handleToggleStatus = useCallback(
    async (service: Service) => {
      if (togglingId) return;
      const nextStatus: AdminServiceInput["status"] =
        service.status === "active" ? "inactive" : "active";
      setTogglingId(service.id);

      try {
        const updated = await setAdminServiceStatus(service.id, nextStatus);
        replaceService(updated);
        setToast({
          type: "success",
          message:
            nextStatus === "active"
              ? `"${updated.serviceName}" is now active and visible to customers.`
              : `"${updated.serviceName}" has been deactivated and hidden from customers.`,
        });
      } catch (err) {
        if (redirectIfAdminAuthError(err, router)) return;
        setToast({
          type: "error",
          message:
            err instanceof ApiError
              ? err.message
              : "We couldn't update the service status. Please try again.",
        });
        if (err instanceof ApiError && err.code === "NOT_FOUND") refresh();
      } finally {
        setTogglingId(null);
      }
    },
    [refresh, replaceService, router, togglingId]
  );

  const requestDelete = useCallback((service: Service) => {
    setDeleteError(null);
    setDeleteTarget(service);
  }, []);

  const dismissDelete = useCallback(() => {
    if (!deleting) {
      setDeleteTarget(null);
      setDeleteError(null);
    }
  }, [deleting]);

  const confirmDelete = useCallback(async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setDeleteError(null);

    try {
      await deleteAdminService(deleteTarget.id);
      const removedName = deleteTarget.serviceName || "Service";
      updateData((previous) =>
        previous ? previous.filter((item) => item.id !== deleteTarget.id) : previous
      );
      setDeleteTarget(null);
      setToast({ type: "success", message: `"${removedName}" was deleted.` });
    } catch (err) {
      if (redirectIfAdminAuthError(err, router)) return;
      const message =
        err instanceof ApiError
          ? err.message
          : "We couldn't delete this service. Please try again.";
      if (err instanceof ApiError && err.code === "NOT_FOUND") {
        setDeleteTarget(null);
        refresh();
      } else {
        setDeleteError(message);
      }
      setToast({ type: "error", message });
    } finally {
      setDeleting(false);
    }
  }, [deleteTarget, deleting, refresh, router, updateData]);

  const busy = togglingId !== null || deleting;

  return (
    <>
      {/* Top bar */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1">
          <h1 className="font-heading text-[28px] font-semibold leading-9 text-balance text-[#231F1E] md:text-[36px] md:leading-[44px]">
            Manage Services
          </h1>
          <p className="font-body text-base leading-6 text-[#6E6561]">
            Review the full catalog, edit service details, toggle availability, or remove services.
          </p>
        </div>

        <Link
          href="/admin/services/add"
          className="inline-flex shrink-0 items-center justify-center gap-1.5 self-start rounded-full bg-[#9D4E5A] px-6 py-2.5 font-body text-[15px] font-semibold leading-5 tracking-[0.1px] text-white shadow-sm transition-colors duration-150 hover:bg-[#823B46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2 sm:self-auto"
        >
          <CirclePlus className="h-4 w-4" aria-hidden="true" />
          <span>Add Service</span>
        </Link>
      </div>

      {loading ? (
        <AdminTableSkeleton rows={5} columns={6} />
      ) : error ? (
        <AdminErrorState
          message={error}
          onRetry={refresh}
          requiresSignIn={requiresSignIn}
          requiresAdmin={requiresAdmin}
          signInCallback="/admin/services"
        />
      ) : (
        <section
          aria-labelledby="manage-services-heading"
          className="overflow-hidden rounded-[16px] border border-[#EAE2D8] bg-white shadow-sm"
        >
          <div className="flex flex-col justify-between gap-2 border-b border-[#EAE2D8] p-6 sm:flex-row sm:items-center">
            <h2
              id="manage-services-heading"
              className="font-heading text-[22px] font-semibold leading-[30px] text-[#231F1E]"
            >
              All Services
            </h2>
            {services ? (
              <span className="font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#6E6561] tabular-nums">
                {services.length} {services.length === 1 ? "service" : "services"}
              </span>
            ) : null}
          </div>

          {!services || services.length === 0 ? (
            <AdminEmptyState
              title="No services yet"
              message="Add your first salon service so customers can browse and request appointments."
              icon={<Sparkles className="h-7 w-7" aria-hidden="true" />}
            >
              <Link
                href="/admin/services/add"
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#9D4E5A] px-5 py-2.5 font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-white transition-colors duration-150 hover:bg-[#823B46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2"
              >
                <CirclePlus className="h-4 w-4" aria-hidden="true" />
                <span>Add Service</span>
              </Link>
            </AdminEmptyState>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#EAE2D8] bg-[#FAF7F2]/60">
                    <th scope="col" className={thClass}>
                      Service
                    </th>
                    <th scope="col" className={thClass}>
                      Category
                    </th>
                    <th scope="col" className={thClass}>
                      Price
                    </th>
                    <th scope="col" className={thClass}>
                      Duration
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
                  {services.map((service) => {
                    const isActive = service.status === "active";
                    const isToggling = togglingId === service.id;
                    const isBusy = busy;

                    return (
                      <tr
                        key={service.id}
                        className="transition-colors duration-150 hover:bg-[#FAF7F2]/60"
                      >
                        <td className={`${tdClass} pl-5`}>
                          <div className="flex items-center gap-3">
                            <ServiceThumb
                              src={service.image}
                              alt={service.serviceName || "Salon service"}
                              className="h-11 w-11"
                            />
                            <div className="min-w-0 max-w-[220px]">
                              <p
                                className="truncate font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#231F1E]"
                                title={service.serviceName}
                              >
                                {service.serviceName || "Untitled service"}
                              </p>
                              <p className="truncate font-body text-[11px] leading-4 text-[#6E6561]">
                                {service.description || "—"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className={`${tdClass} whitespace-nowrap`}>
                          <span className="font-body text-[13px] leading-[18px] text-[#6E6561]">
                            {service.category || "—"}
                          </span>
                        </td>

                        <td className={`${tdClass} whitespace-nowrap`}>
                          <span className="font-body text-[13px] font-semibold leading-[18px] text-[#231F1E] tabular-nums">
                            {formatPrice(service.price)}
                          </span>
                        </td>

                        <td className={`${tdClass} whitespace-nowrap`}>
                          <span className="font-body text-[13px] leading-[18px] text-[#6E6561] tabular-nums">
                            {service.duration > 0 ? `${service.duration} min` : "—"}
                          </span>
                        </td>

                        <td className={`${tdClass} whitespace-nowrap`}>
                          <ServiceStatusBadge status={service.status} />
                        </td>

                        <td className={`${tdClass} whitespace-nowrap pr-5 text-right`}>
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <Link
                              href={`/admin/services/${encodeURIComponent(service.id)}/edit`}
                              aria-label={`Edit ${service.serviceName || "service"}`}
                              className={`inline-flex items-center justify-center gap-1 rounded-full border border-[#EAE2D8] bg-white px-3 py-1.5 font-body text-[12px] font-semibold leading-4 tracking-[0.4px] text-[#231F1E] transition-colors duration-150 hover:border-[#9D4E5A] hover:text-[#9D4E5A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2 ${
                                isBusy ? "pointer-events-none opacity-60" : ""
                              }`}
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Edit</span>
                            </Link>

                            <button
                              type="button"
                              onClick={() => handleToggleStatus(service)}
                              disabled={isBusy}
                              aria-label={`${
                                isActive ? "Deactivate" : "Activate"
                              } ${service.serviceName || "service"}`}
                              className="inline-flex items-center justify-center gap-1 rounded-full border border-[#EAE2D8] bg-white px-3 py-1.5 font-body text-[12px] font-semibold leading-4 tracking-[0.4px] text-[#6E6561] transition-colors duration-150 hover:border-[#9D4E5A] hover:text-[#9D4E5A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {isToggling ? (
                                <Loader2
                                  className="h-3.5 w-3.5 animate-spin"
                                  aria-hidden="true"
                                />
                              ) : isActive ? (
                                <PowerOff className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <Power className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                              <span>
                                {isToggling
                                  ? isActive
                                    ? "Deactivating…"
                                    : "Activating…"
                                  : isActive
                                    ? "Deactivate"
                                    : "Activate"}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => requestDelete(service)}
                              disabled={isBusy}
                              aria-label={`Delete ${service.serviceName || "service"}`}
                              className="inline-flex items-center justify-center gap-1 rounded-full border border-[#BA1A1A]/40 bg-white px-3 py-1.5 font-body text-[12px] font-semibold leading-4 tracking-[0.4px] text-[#BA1A1A] transition-colors duration-150 hover:bg-[#BA1A1A]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BA1A1A] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Delete</span>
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
        </section>
      )}

      {deleteTarget ? (
        <>
          <DeleteServiceDialog
            service={deleteTarget}
            busy={deleting}
            onClose={dismissDelete}
            onConfirm={confirmDelete}
          />
          {deleteError ? (
            <div className="pointer-events-none fixed inset-x-0 top-4 z-[90] flex justify-center px-4">
              <p
                role="alert"
                className="rounded-[12px] border border-[#F3BFC0] bg-[#FFF1F1] px-4 py-2 font-body text-sm leading-5 text-[#BA1A1A] shadow-lg"
              >
                {deleteError}
              </p>
            </div>
          ) : null}
        </>
      ) : null}

      <AuthToast toast={toast} onDismiss={dismissToast} />
    </>
  );
}
