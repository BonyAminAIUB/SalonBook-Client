"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError } from "@/lib/api/http";

type Fetcher<T> = (options: { signal?: AbortSignal }) => Promise<T>;

/**
 * Small data-loading hook for admin pages: tracks loading/error/auth states
 * and exposes `refresh` + `updateData` for optimistic list updates after
 * confirm/cancel/delete/toggle mutations.
 */
export function useAdminResource<T>(fetcher: Fetcher<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [requiresSignIn, setRequiresSignIn] = useState(false);
  const [requiresAdmin, setRequiresAdmin] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    (async () => {
      try {
        const result = await fetcher({ signal: controller.signal });
        if (!active) return;
        setData(result);
        setError(null);
        setRequiresSignIn(false);
        setRequiresAdmin(false);
      } catch (err) {
        if (!active || controller.signal.aborted) return;
        if (err instanceof ApiError && err.status === 401) {
          setRequiresSignIn(true);
          setRequiresAdmin(false);
          setError(err.message);
          return;
        }
        if (err instanceof ApiError && err.status === 403 && err.code === "ADMIN_REQUIRED") {
          setRequiresAdmin(true);
          setRequiresSignIn(false);
          setError(err.message);
          return;
        }
        setRequiresSignIn(false);
        setRequiresAdmin(false);
        setError(
          err instanceof ApiError
            ? err.message
            : "We couldn't load this data. Please try again."
        );
      }
    })();

    return () => {
      active = false;
      controller.abort();
    };
  }, [fetcher, version]);

  const refresh = useCallback(() => {
    setError(null);
    setRequiresSignIn(false);
    setRequiresAdmin(false);
    setVersion((value) => value + 1);
  }, []);

  const updateData = useCallback((updater: T | ((previous: T) => T)) => {
    setData((previous) => {
      if (previous === null) return previous;
      return typeof updater === "function"
        ? (updater as (value: T) => T)(previous)
        : updater;
    });
  }, []);

  return {
    data,
    loading: data === null && error === null,
    error,
    requiresSignIn,
    requiresAdmin,
    refresh,
    updateData,
  };
}
