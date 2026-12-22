"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, clearAuthToken } from "@/lib/api/http";
import {
  cancelAppointment,
  createCheckoutSessionUrl,
  type CustomerAppointment,
} from "@/lib/api/appointments";
import { setAuthUser } from "@/lib/auth-store";
import type { ToastMessage } from "@/components/auth/AuthToast";

type Params = {
  replaceAppointment: (appointment: CustomerAppointment) => void;
  refresh: () => void;
  initialToast?: ToastMessage;
};

/**
 * Shared actions for the Overview preview and the My Appointments page:
 * details modal, cancel confirmation dialog (pending only) and Stripe checkout.
 */
export function useAppointmentActions({
  replaceAppointment,
  refresh,
  initialToast = null,
}: Params) {
  const router = useRouter();
  const [toast, setToast] = useState<ToastMessage>(initialToast);
  const dismissToast = useCallback(() => setToast(null), []);

  const [details, setDetails] = useState<CustomerAppointment | null>(null);
  const [cancelTarget, setCancelTarget] = useState<CustomerAppointment | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [payingId, setPayingId] = useState<string | null>(null);

  const handleUnauthorized = useCallback(() => {
    clearAuthToken();
    setAuthUser(null);
    const callback = `${window.location.pathname}${window.location.search}`;
    router.replace(`/sign-in?callbackUrl=${encodeURIComponent(callback)}`);
  }, [router]);

  const openDetails = useCallback((appointment: CustomerAppointment) => {
    setDetails(appointment);
  }, []);
  const closeDetails = useCallback(() => setDetails(null), []);

  const requestCancel = useCallback((appointment: CustomerAppointment) => {
    setCancelTarget(appointment);
  }, []);
  const dismissCancel = useCallback(() => setCancelTarget(null), []);

  const confirmCancel = useCallback(async () => {
    if (!cancelTarget || cancelling) return;
    setCancelling(true);

    try {
      const updated = await cancelAppointment(cancelTarget.id);
      replaceAppointment(updated);
      setCancelTarget(null);
      setToast({
        type: "success",
        message: `Your ${updated.serviceName || "appointment"} request has been cancelled.`,
      });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        handleUnauthorized();
        return;
      }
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
  }, [cancelTarget, cancelling, handleUnauthorized, refresh, replaceAppointment]);

  const handlePay = useCallback(
    async (appointment: CustomerAppointment) => {
      if (payingId) return;
      setPayingId(appointment.id);

      try {
        const url = await createCheckoutSessionUrl(appointment.id);
        window.location.assign(url);
      } catch (error) {
        setPayingId(null);
        if (error instanceof ApiError && error.status === 401) {
          handleUnauthorized();
          return;
        }
        setToast({
          type: "error",
          message:
            error instanceof ApiError
              ? error.message
              : "We couldn't start the payment session. Please try again.",
        });
        if (
          error instanceof ApiError &&
          (error.code === "ALREADY_PAID" || error.code === "PAYMENT_NOT_AVAILABLE")
        ) {
          refresh();
        }
      }
    },
    [handleUnauthorized, payingId, refresh]
  );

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
    payingId,
    handlePay,
  };
}
