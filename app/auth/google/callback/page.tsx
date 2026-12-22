"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import AuthShell from "@/components/auth/AuthShell";
import { fetchCurrentUser, resolvePostAuthPath, sanitizeCallback } from "@/lib/api/auth";
import { clearAuthToken, setAuthToken } from "@/lib/api/http";
import { setAuthUser } from "@/lib/auth-store";

/**
 * Landing page for the Google OAuth redirect. The API puts the session token
 * in the URL hash (never sent to servers); we store it, hydrate the user and
 * route by role (admin -> /admin/dashboard, customer -> callbackUrl or /dashboard).
 */
export default function GoogleCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    let active = true;
    const fail = (code: string) => {
      window.location.replace(`/sign-in?oauthError=${code}`);
    };

    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const token = hashParams.get("token");
    const callbackUrl = sanitizeCallback(hashParams.get("callbackUrl"));

    if (!token) {
      fail("google_failed");
      return;
    }

    // Remove the token from the address bar before doing anything else.
    window.history.replaceState(null, "", window.location.pathname);

    (async () => {
      try {
        setAuthToken(token);
        const user = await fetchCurrentUser();
        if (!active) return;
        setAuthUser(user);
        router.replace(resolvePostAuthPath(user, callbackUrl));
        router.refresh();
      } catch {
        if (!active) return;
        clearAuthToken();
        setAuthUser(null);
        fail("google_failed");
      }
    })();

    return () => {
      active = false;
    };
  }, [router]);

  return (
    <AuthShell>
      <div className="flex flex-col items-center gap-4 py-6 text-center" role="status" aria-live="polite">
        <Loader2 className="h-8 w-8 animate-spin text-[#9D4E5A]" aria-hidden="true" />
        <h1 className="font-heading text-[28px] font-semibold leading-9 text-[#231F1E]">
          Signing you in…
        </h1>
        <p className="font-body text-sm leading-[21px] text-[#6E6561]">
          Completing Google sign-in. You&apos;ll be redirected in a moment.
        </p>
      </div>
    </AuthShell>
  );
}
