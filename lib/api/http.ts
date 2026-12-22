/**
 * Shared HTTP plumbing for the SalonBook Express API clients.
 * Base URL comes from the client `.env`: NEXT_PUBLIC_SERVER_URL.
 */
const DEFAULT_BASE_URL = "http://localhost:8000";

export const API_BASE_URL = (process.env.NEXT_PUBLIC_SERVER_URL || DEFAULT_BASE_URL).replace(
  /\/+$/,
  ""
);

/** localStorage key holding the JWT returned by /api/auth/login. */
export const AUTH_TOKEN_KEY = "salonbook_auth_token";

export type ApiErrorOptions = {
  status?: number;
  code?: string;
  errors?: Record<string, string>;
};

/** Error thrown for any API failure; carries HTTP status + machine-readable code. */
export class ApiError extends Error {
  readonly status?: number;
  readonly code?: string;
  readonly errors?: Record<string, string>;

  constructor(message: string, options: ApiErrorOptions = {}) {
    super(message);
    this.name = "ApiError";
    this.status = options.status;
    this.code = options.code;
    this.errors = options.errors;
  }
}

/* ------------------------------- token storage ------------------------------ */

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(AUTH_TOKEN_KEY, token);
  } catch {
    /* storage unavailable (private mode) — the session simply won't persist */
  }
}

export function clearAuthToken(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(AUTH_TOKEN_KEY);
  } catch {
    /* ignore */
  }
}

/* -------------------------------- requests --------------------------------- */

export type ApiRequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  /** JSON-serialised request body. */
  body?: unknown;
  /** `null` = no Authorization header; omitted = read the stored token. */
  token?: string | null;
  signal?: AbortSignal;
  timeoutMs?: number;
};

const FRIENDLY_NETWORK_ERROR =
  "We couldn't reach the SalonBook API. Make sure salonbook-server is running on port 8000.";

/**
 * Perform a JSON request against the Express API.
 * Rejects with `ApiError` — server-provided `message`/`code`/`errors` are preserved
 * so the UI can show the backend's user-friendly text.
 */
export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const { method = "GET", body, signal, timeoutMs = 10000 } = options;

  const controller = new AbortController();
  let timedOut = false;
  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const forwardAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener("abort", forwardAbort, { once: true });
  }

  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const token = options.token === undefined ? getAuthToken() : options.token;
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
      cache: "no-store",
      credentials: "include",
    });

    let payload: unknown = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    const data = payload as {
      message?: string;
      code?: string;
      errors?: Record<string, string>;
    } | null;

    if (!response.ok) {
      throw new ApiError(
        data?.message || `The request failed with status ${response.status}.`,
        { status: response.status, code: data?.code, errors: data?.errors }
      );
    }

    return data as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;

    if ((error as Error)?.name === "AbortError") {
      if (timedOut) {
        throw new ApiError(
          "The request timed out. Please check your connection and try again."
        );
      }
      throw error; // caller cancelled — let the caller ignore it
    }

    throw new ApiError(FRIENDLY_NETWORK_ERROR);
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener("abort", forwardAbort);
  }
}
