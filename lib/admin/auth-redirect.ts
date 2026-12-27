import { ApiError, clearAuthToken } from "@/lib/api/http";
import { setAuthUser } from "@/lib/auth-store";

type ReplaceRouter = { replace: (href: string) => void };

/**
 * Redirect on admin API auth failures:
 *  - 401 -> clear session and go to Sign In (preserving the current path)
 *  - 403 ADMIN_REQUIRED -> the session is a customer, send to Customer Dashboard
 * Returns true when a redirect was started.
 */
export function redirectIfAdminAuthError(error: unknown, router: ReplaceRouter): boolean {
  if (!(error instanceof ApiError)) return false;

  if (error.status === 401) {
    clearAuthToken();
    setAuthUser(null);
    const callback =
      typeof window !== "undefined"
        ? `${window.location.pathname}${window.location.search}`
        : "/admin/dashboard";
    router.replace(`/sign-in?callbackUrl=${encodeURIComponent(callback)}`);
    return true;
  }

  if (error.status === 403 && error.code === "ADMIN_REQUIRED") {
    router.replace("/dashboard");
    return true;
  }

  return false;
}
