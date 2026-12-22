"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, LogIn, ShieldAlert } from "lucide-react";
import { signIn } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/http";

/**
 * Only allow same-site relative redirects so `callbackUrl`
 * can never bounce users off-site.
 */
function sanitizeCallback(raw: string | null): string {
  if (!raw) return "/";
  if (!raw.startsWith("/") || raw.startsWith("//")) return "/";
  return raw;
}

export default function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = sanitizeCallback(searchParams.get("callbackUrl"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const errors: { email?: string; password?: string } = {};
    if (!email.trim()) errors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      errors.email = "Enter a valid email address";
    if (!password) errors.password = "Password is required";

    setFieldErrors(errors);
    setFormError(null);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      await signIn(email.trim(), password);
      router.replace(callbackUrl);
      router.refresh();
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : "Something went wrong while signing in. Please try again.";
      setFormError(message);
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-xl border border-[#EAE2D8] bg-white p-6 shadow-[0_1px_3px_rgba(34,29,26,0.05)] sm:p-8">
      <div className="mb-6 text-center">
        <h1 className="font-heading text-[28px] font-semibold leading-9 text-[#231F1E]">
          Welcome back
        </h1>
        <p className="mt-2 font-body text-sm leading-6 text-[#6E6561]">
          Sign in to request appointments and track your bookings.
        </p>
      </div>

      {formError ? (
        <div
          role="alert"
          className="mb-5 flex items-start gap-3 rounded-xl border border-[#EAE2D8] bg-[#FFECED] px-4 py-3"
        >
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#BA1A1A]" aria-hidden="true" />
          <p className="font-body text-sm leading-5 text-[#591926]">{formError}</p>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <label
            htmlFor="sign-in-email"
            className="font-body text-sm font-semibold text-[#231F1E]"
          >
            Email
          </label>
          <input
            id="sign-in-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            placeholder="you@example.com"
            className="rounded-xl border border-[#EAE2D8] bg-[#FAF7F2] px-4 py-2.5 font-body text-sm text-[#231F1E] placeholder:text-[#6E6561] focus:border-[#9D4E5A] focus:outline-none focus:ring-1 focus:ring-[#9D4E5A]"
          />
          {fieldErrors.email ? (
            <p className="font-body text-xs text-[#BA1A1A]">{fieldErrors.email}</p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor="sign-in-password"
            className="font-body text-sm font-semibold text-[#231F1E]"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="sign-in-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={Boolean(fieldErrors.password)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-[#EAE2D8] bg-[#FAF7F2] px-4 py-2.5 pr-11 font-body text-sm text-[#231F1E] placeholder:text-[#6E6561] focus:border-[#9D4E5A] focus:outline-none focus:ring-1 focus:ring-[#9D4E5A]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#6E6561] transition-colors hover:text-[#9D4E5A]"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {fieldErrors.password ? (
            <p className="font-body text-xs text-[#BA1A1A]">{fieldErrors.password}</p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#9D4E5A] px-6 py-3 font-body text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#823B46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <LogIn className="h-4 w-4" aria-hidden="true" />
          )}
          {submitting ? "Signing in…" : "Sign In"}
        </button>
      </form>

      <p className="mt-6 text-center font-body text-sm text-[#6E6561]">
        Don&apos;t have an account yet?{" "}
        <Link
          href="/sign-up"
          className="font-semibold text-[#9D4E5A] transition-colors hover:text-[#823B46]"
        >
          Sign Up
        </Link>
      </p>
    </div>
  );
}
