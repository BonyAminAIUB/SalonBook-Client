import type { Service } from "@/lib/data/services";

/**
 * Client for the SalonBook Express API (`salonbook-server`).
 * Base URL comes from the client `.env`: NEXT_PUBLIC_SERVER_URL.
 */
const DEFAULT_BASE_URL = "http://localhost:8000";

const API_BASE_URL = (process.env.NEXT_PUBLIC_SERVER_URL || DEFAULT_BASE_URL).replace(
  /\/+$/,
  ""
);

export type ServiceListQuery = {
  /** Defaults to `active` — the catalog only ever shows active services. */
  status?: "active" | "inactive" | "all";
  search?: string;
  /** Display name ("Makeup") or slug ("makeup"). */
  category?: string | null;
  sort?: "default" | "price-asc" | "price-desc" | "name-asc" | "name-desc" | "newest";
};

export class ServicesApiError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ServicesApiError";
    this.status = status;
  }
}

export function buildServicesUrl(query: ServiceListQuery = {}): string {
  const params = new URLSearchParams();
  params.set("status", query.status ?? "active");
  if (query.search?.trim()) params.set("search", query.search.trim());
  if (query.category) params.set("category", query.category);
  if (query.sort && query.sort !== "default") params.set("sort", query.sort);
  return `${API_BASE_URL}/api/services?${params.toString()}`;
}

type RawService = Partial<Service> & { _id?: string };

/** GET /api/services/:id — one service by Mongo `_id`. */
export async function fetchServiceById(
  id: string,
  options: { signal?: AbortSignal; timeoutMs?: number } = {}
): Promise<Service> {
  const serviceId = String(id ?? "").trim();
  if (!serviceId) {
    throw new ServicesApiError("We couldn't find this service.", 404);
  }

  const controller = new AbortController();
  let timedOut = false;

  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, options.timeoutMs ?? 10000);

  const forwardAbort = () => controller.abort();
  if (options.signal) {
    if (options.signal.aborted) controller.abort();
    else options.signal.addEventListener("abort", forwardAbort, { once: true });
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/services/${encodeURIComponent(serviceId)}`,
      {
        signal: controller.signal,
        headers: { Accept: "application/json" },
        cache: "no-store",
        credentials: "include",
      }
    );

    if (response.status === 404) {
      throw new ServicesApiError(
        "We couldn't find this service. It may have been removed.",
        404
      );
    }
    if (!response.ok) {
      throw new ServicesApiError(
        `The services API responded with status ${response.status}.`,
        response.status
      );
    }

    const data: unknown = await response.json();
    const payload = data as { success?: boolean; service?: RawService };

    if (!payload || payload.success !== true || !payload.service) {
      throw new ServicesApiError("The services API returned an unexpected response.");
    }

    return normalizeService(payload.service);
  } catch (error) {
    if (error instanceof ServicesApiError) throw error;

    if ((error as Error)?.name === "AbortError") {
      if (timedOut) {
        throw new ServicesApiError(
          "The request timed out. Please check your connection and try again."
        );
      }
      throw error;
    }

    throw new ServicesApiError(
      "We couldn't reach the SalonBook API. Make sure salonbook-server is running on port 8000."
    );
  } finally {
    clearTimeout(timeoutId);
    options.signal?.removeEventListener("abort", forwardAbort);
  }
}


/** Normalise an API payload so the UI always receives the fields it renders. */
function normalizeService(raw: RawService): Service {
  return {
    id: String(raw.id ?? raw._id ?? ""),
    serviceName: String(raw.serviceName ?? ""),
    category: String(raw.category ?? ""),
    price: Number(raw.price ?? 0),
    duration: Number(raw.duration ?? 0),
    description: String(raw.description ?? ""),
    image: String(raw.image ?? ""),
    status: raw.status === "inactive" ? "inactive" : "active",
  };
}

/**
 * Fetch services from the Express backend.
 * Rejects with a user-friendly `ServicesApiError` when the request fails.
 */
export async function fetchServices(
  query: ServiceListQuery = {},
  options: { signal?: AbortSignal; timeoutMs?: number } = {}
): Promise<Service[]> {
  const controller = new AbortController();
  let timedOut = false;

  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, options.timeoutMs ?? 10000);

  const forwardAbort = () => controller.abort();
  if (options.signal) {
    if (options.signal.aborted) controller.abort();
    else options.signal.addEventListener("abort", forwardAbort, { once: true });
  }

  try {
    const response = await fetch(buildServicesUrl(query), {
      signal: controller.signal,
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new ServicesApiError(
        `The services API responded with status ${response.status}.`,
        response.status
      );
    }

    const data: unknown = await response.json();
    const payload = data as { success?: boolean; services?: RawService[] };

    if (!payload || payload.success !== true || !Array.isArray(payload.services)) {
      throw new ServicesApiError("The services API returned an unexpected response.");
    }

    return payload.services.map(normalizeService);
  } catch (error) {
    if (error instanceof ServicesApiError) throw error;

    if ((error as Error)?.name === "AbortError") {
      if (timedOut) {
        throw new ServicesApiError(
          "The request timed out. Please check your connection and try again."
        );
      }
      // The caller cancelled the request (filter changed / unmounted).
      throw error;
    }

    throw new ServicesApiError(
      "We couldn't reach the SalonBook API. Make sure salonbook-server is running on port 8000."
    );
  } finally {
    clearTimeout(timeoutId);
    options.signal?.removeEventListener("abort", forwardAbort);
  }
}
