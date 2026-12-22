import {
  API_BASE_URL,
  apiRequest,
  ApiError,
  clearAuthToken,
  getAuthToken,
  setAuthToken,
} from "./http";
import { setAuthUser } from "../auth-store";

/** The shape returned by `/api/auth/*` (matches `serializeUser` on the backend). */
export type AuthUser = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  image?: string | null;
  role: "customer" | "admin";
  isBlocked: boolean;
};

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
  image?: string | null;
};

export type ProfileUpdateInput = {
  name: string;
  phone?: string;
  image?: string | null;
};

export type OAuthErrorCode = string | null | undefined;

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
  setAuthUser(data.user);
  return data.user;
}

/** POST /api/auth/register — creates a customer account and starts a session. */
export async function signUp(input: RegisterInput): Promise<AuthUser> {
  const data = await apiRequest<{
    success?: boolean;
    user?: AuthUser;
    token?: string;
  }>("/api/auth/register", {
    method: "POST",
    body: input,
    token: null,
  });

  if (!data?.success || !data.token || !data.user) {
    throw new ApiError("Sign up failed. Please try again.");
  }

  setAuthToken(data.token);
  setAuthUser(data.user);
  return data.user;
}

/** POST /api/auth/upload-avatar — uploads a base64 data URL to ImgBB via the API. */
export async function uploadAvatar(dataUrl: string): Promise<string> {
  const data = await apiRequest<{ success?: boolean; url?: string }>("/api/auth/upload-avatar", {
    method: "POST",
    body: { image: dataUrl },
    token: null,
    timeoutMs: 30000,
  });

  if (!data?.success || !data.url) {
    throw new ApiError("We couldn't upload your image. Please try again or paste an image URL.");
  }
  return data.url;
}

/** PATCH /api/auth/profile — updates own name/phone/image and syncs the auth store. */
export async function updateProfile(input: ProfileUpdateInput): Promise<AuthUser> {
  const data = await apiRequest<{ success?: boolean; user?: AuthUser }>("/api/auth/profile", {
    method: "PATCH",
    body: input,
  });

  if (!data?.success || !data.user) {
    throw new ApiError("We couldn't update your profile. Please try again.");
  }

  setAuthUser(data.user);
  return data.user;
}

/** Clear the local session and best-effort invalidate it server-side. */
export function signOut(): void {
  const token = getAuthToken();
  clearAuthToken();
  setAuthUser(null);
  if (token) {
    void apiRequest("/api/auth/logout", { method: "POST", token }).catch(() => {
      /* the local session is already gone — nothing else to do */
    });
  }
}

/* ------------------------------ auth redirects ----------------------------- */

/**
 * Only allow same-site relative paths so `callbackUrl` can never bounce users
 * off-site, and never redirect back into the auth pages themselves.
 */
export function sanitizeCallback(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const value = raw.trim();
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return null;
  const path = value.split("?")[0].split("#")[0];
  if (path === "/sign-in" || path === "/sign-up" || path.startsWith("/auth/")) return null;
  return value.slice(0, 300);
}

/**
 * Where to send a user after authentication:
 * admins always land on the Admin Dashboard; customers go back to the page
 * they came from (callbackUrl) or their Customer Dashboard.
 */
export function resolvePostAuthPath(
  user: Pick<AuthUser, "role">,
  callbackUrl?: string | null
): string {
  if (user.role === "admin") return "/admin/dashboard";
  return sanitizeCallback(callbackUrl) ?? "/dashboard";
}

/** Start URL for Google OAuth (the API redirects back to /auth/google/callback). */
export function buildGoogleAuthUrl(options: {
  callbackUrl?: string | null;
  returnTo: "/sign-in" | "/sign-up";
}): string {
  const params = new URLSearchParams();
  const callback = sanitizeCallback(options.callbackUrl);
  if (callback) params.set("callbackUrl", callback);
  params.set("returnTo", options.returnTo);
  return `${API_BASE_URL}/api/auth/google?${params.toString()}`;
}

/** Friendly toast text for OAuth failures reported back in `?oauthError=`. */
export function oauthErrorMessage(code: OAuthErrorCode): string | null {
  if (!code) return null;
  switch (code) {
    case "google_not_configured":
      return "Google sign-in isn't configured yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to the server environment.";
    case "google_denied":
      return "Google sign-in was cancelled.";
    case "google_failed":
      return "Google sign-in failed. Please try again.";
    default:
      return "Google sign-in failed. Please try again.";
  }
}
