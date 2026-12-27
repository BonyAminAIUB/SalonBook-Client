"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError } from "@/lib/api/http";
import {
  cancelAdminAppointment,
  confirmAdminAppointment,
  type AdminAppointment,
} from "@/lib/api/admin";
import { redirectIfAdminAuthError } from "@/lib/admin/auth-redirect";
import type { ToastMessage } from "@/components/auth/AuthToast";

type Params = {
  onUpdate: (appointment: AdminAppointment) => void;
  refresh: () => void;
  initialToast?: ToastMessage;
};

/**
 * Shared admin appointment actions: details modal, confirm (pending only),
 * cancel confirmation (pending/confirmed) and toast handling.
 */
export function useAdminAppointmentActions({
  onUpdate,
  refresh,
  initialToast = null,
}: Params) {
  const router = useRouter();
  const [toast, setToast] = useState<ToastMessage>(initialToast);
  const dismissToast = useCallback(() => setToast(null), []);

  const [details, setDetails] = useState<AdminAppointment | null>(null);
  const [cancelTarget, setCancelTarget] = useState<AdminAppointment | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  const openDetails = useCallback((appointment: AdminAppointment) => {
    setDetails(appointment);
  }, []);
  const closeDetails = useCallback(() => setDetails(null), []);

  const requestCancel = useCallback((appointment: AdminAppointment) => {
    setCancelTarget(appointment);
  }, []);
  const dismissCancel = useCallback(() => {
    if (!cancelling) setCancelTarget(null);
  }, [cancelling]);

  const handleConfirm = useCallback(
    async (appointment: AdminAppointment) => {
      if (confirmingId) return;
      setConfirmingId(appointment.id);

      try {
        const updated = await confirmAdminAppointment(appointment.id);
        onUpdate(updated);
        setToast({
          type: "success",
          message: `Appointment for ${updated.customerName || "the customer"} has been confirmed.`,
        });
      } catch (error) {
        if (redirectIfAdminAuthError(error, router)) return;
        setToast({
          type: "error",
          message:
            error instanceof ApiError
              ? error.message
              : "We couldn't confirm this appointment. Please try again.",
        });
        if (
          error instanceof ApiError &&
          (error.code === "NOT_CONFIRMABLE" || error.code === "NOT_FOUND")
        ) {
          refresh();
        }
      } finally {
        setConfirmingId(null);
      }
    },
    [confirmingId, onUpdate, refresh, router]
  );

  const confirmCancel = useCallback(async () => {
    if (!cancelTarget || cancelling) return;
    setCancelling(true);

    try {
      const updated = await cancelAdminAppointment(cancelTarget.id);
      onUpdate(updated);
      setCancelTarget(null);
      setToast({
        type: "success",
        message: `Appointment for ${updated.customerName || "the customer"} has been cancelled.`,
      });
    } catch (error) {
      if (redirectIfAdminAuthError(error, router)) return;
      setToast({
        type: "error",
        message:
          error instanceof ApiError
            ? error.message
            : "We couldn't cancel this appointment. Please try again.",
      });
      if (
        error instanceof ApiError &&
        (error.code === "NOT_CANCELLABLE" || error.code === "NOT_FOUND")
      ) {
        setCancelTarget(null);
        refresh();
      }
    } finally {
      setCancelling(false);
    }
  }, [cancelTarget, cancelling, onUpdate, refresh, router]);

  return {
    toast,
    dismissToast,
    details,
    openDetails,
    closeDetails,
    cancelTarget,
    requestCancel,
    dismissCancel,
    cancelling,
    confirmCancel,
    confirmingId,
    handleConfirm,
  };
}
