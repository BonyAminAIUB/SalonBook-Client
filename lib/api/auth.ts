import { apiRequest, ApiError, clearAuthToken, getAuthToken, setAuthToken } from "./http";

/** The shape returned by `/api/auth/*` (matches `serializeUser` on the backend). */
export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: "customer" | "admin";
  isBlocked: boolean;
};

/**
 * Resolve the signed-in user from the stored session token.
 * Rejects with `ApiError(status=401)` when the token is missing/expired.
 */
export async function fetchCurrentUser(options: { signal?: AbortSignal } = {}): Promise<AuthUser> {
  const token = getAuthToken();
  if (!token) {
    throw new ApiError("You need to sign in to continue.", {
      status: 401,
      code: "UNAUTHENTICATED",
    });
  }

  const data = await apiRequest<{ success?: boolean; user?: AuthUser }>("/api/auth/me", {
    token,
    signal: options.signal,
  });

  if (!data?.success || !data.user) {
    throw new ApiError("We couldn't verify your session. Please sign in again.", {
      status: 401,
      code: "UNAUTHENTICATED",
    });
  }

  return data.user;
}

/** POST /api/auth/login — stores the returned JWT and resolves the user. */
export async function signIn(email: string, password: string): Promise<AuthUser> {
  const data = await apiRequest<{
    success?: boolean;
    user?: AuthUser;
    token?: string;
  }>("/api/auth/login", {
    method: "POST",
    body: { email, password },
    token: null,
  });

  if (!data?.success || !data.token || !data.user) {
    throw new ApiError("Sign in failed. Please try again.");
  }

  setAuthToken(data.token);
  return data.user;
}

/** Clear the local session and best-effort invalidate it server-side. */
export function signOut(): void {
  const token = getAuthToken();
  clearAuthToken();
  if (token) {
    void apiRequest("/api/auth/logout", { method: "POST", token }).catch(() => {
      /* the local session is already gone — nothing else to do */
    });
  }
}
