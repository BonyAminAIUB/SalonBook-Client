"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError } from "@/lib/api/http";
import { fetchMyAppointments, type CustomerAppointment } from "@/lib/api/appointments";

/**
 * Loads the signed-in customer's own appointments (`GET /api/appointments/mine`)
 * and exposes helpers used by Overview and My Appointments.
 */
export function useCustomerAppointments() {
  // `null` while the first request is in flight (or after a retry).
  const [appointments, setAppointments] = useState<CustomerAppointment[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [requiresSignIn, setRequiresSignIn] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    (async () => {
      try {
        const data = await fetchMyAppointments({ signal: controller.signal });
        if (!active) return;
        setAppointments(data);
        setError(null);
        setRequiresSignIn(false);
      } catch (err) {
        if (!active || controller.signal.aborted) return;
        if (err instanceof ApiError && err.status === 401) {
          setRequiresSignIn(true);
          setError(err.message);
          return;
        }
        setRequiresSignIn(false);
        setError(
          err instanceof ApiError
            ? err.message
            : "We couldn't load your appointments. Please try again."
        );
      }
    })();

    return () => {
      active = false;
      controller.abort();
    };
  }, [version]);

  const refresh = useCallback(() => {
    setError(null);
    setRequiresSignIn(false);
    setVersion((value) => value + 1);
  }, []);

  const replaceAppointment = useCallback((updated: CustomerAppointment) => {
    setAppointments((previous) =>
      previous
        ? previous.map((appointment) =>
            appointment.id === updated.id ? updated : appointment
          )
        : previous
    );
  }, []);

  return {
    appointments: appointments ?? [],
    loading: appointments === null && error === null,
    error,
    requiresSignIn,
    refresh,
    replaceAppointment,
  };
}
