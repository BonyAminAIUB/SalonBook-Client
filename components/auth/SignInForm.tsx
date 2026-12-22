"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { ApiError } from "@/lib/api/http";
import {
  buildGoogleAuthUrl,
  oauthErrorMessage,
  resolvePostAuthPath,
  sanitizeCallback,
  signIn,
} from "@/lib/api/auth";
import AuthToast, { type ToastMessage } from "@/components/auth/AuthToast";
import GoogleButton from "@/components/auth/GoogleButton";

type FieldErrors = { email?: string; password?: string };

const inputClass =
  "w-full rounded-[10px] border border-[#EAE2D8] bg-[#FAF7F2] pl-10 pr-4 py-2.5 font-body text-sm leading-[21px] text-[#231F1E] placeholder:text-[#6E6561] transition-colors duration-150 focus:border-[#9D4E5A] focus:outline-none focus:ring-1 focus:ring-[#9D4E5A]";
const labelClass =
  "font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#231F1E]";
const fieldIconClass =
  "pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#6E6561]";
const errorClass = "font-body text-xs leading-4 text-[#BA1A1A]";

export default function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = sanitizeCallback(searchParams.get("callbackUrl"));
  const linkQuery = callbackUrl ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : "";
  const oauthError = searchParams.get("oauthError");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [toast, setToast] = useState<ToastMessage>(() => {
    const message = oauthErrorMessage(oauthError);
    return message ? { type: "error", message } : null;
  });
  const dismissToast = useCallback(() => setToast(null), []);

  const clearError = (key: keyof FieldErrors) => {
    setFieldErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const trimmedEmail = email.trim();
    const errors: FieldErrors = {};
    if (!trimmedEmail) errors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail))
      errors.email = "Enter a valid email address";
    if (!password) errors.password = "Password is required";

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setToast({ type: "error", message: "Please fix the highlighted fields and try again." });
      return;
    }

    setSubmitting(true);
    try {
      const user = await signIn(trimmedEmail, password);
      const destination = resolvePostAuthPath(user, callbackUrl);

      if (user.isBlocked) {
        setToast({
          type: "warning",
          message:
            "Your account is blocked. You can sign in, but appointment booking is disabled — contact the salon to reactivate it.",
        });
      } else {
        setToast({ type: "success", message: "Signed in successfully. Welcome back!" });
      }

      window.setTimeout(() => {
        router.replace(destination);
        router.refresh();
      }, user.isBlocked ? 1400 : 800);
    } catch (error) {
      if (error instanceof ApiError) {
        const serverErrors = error.errors;
        if (serverErrors) {
          setFieldErrors({
            ...(serverErrors.email ? { email: serverErrors.email } : {}),
            ...(serverErrors.password ? { password: serverErrors.password } : {}),
          });
        }
        setToast({
          type: "error",
          message: error.message || "Incorrect email or password.",
        });
      } else {
        setToast({
          type: "error",
          message: "Something went wrong while signing in. Please try again.",
        });
      }
      setSubmitting(false);
    }
  };

  const handleGoogle = () => {
    setGoogleLoading(true);
    window.location.assign(buildGoogleAuthUrl({ callbackUrl, returnTo: "/sign-in" }));
  };

  return (
    <>
      {/* Heading & Subtitle */}
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-[28px] font-semibold leading-9 text-[#231F1E]">
          Welcome Back
        </h1>
        <p className="font-body text-sm leading-[21px] text-[#6E6561]">
          Sign in to your SalonBook account to manage appointments.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {/* Email Address */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="sign-in-email" className={labelClass}>
            Email Address
          </label>
          <div className="relative">
            <Mail className={fieldIconClass} aria-hidden="true" />
            <input
              id="sign-in-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                clearError("email");
              }}
              aria-invalid={Boolean(fieldErrors.email)}
              placeholder="you@example.com"
              className={inputClass}
            />
          </div>
          {fieldErrors.email ? (
            <p role="alert" className={errorClass}>
              {fieldErrors.email}
            </p>
          ) : null}
        </div>

        {/* Password */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="sign-in-password" className={labelClass}>
            Password
          </label>
          <div className="relative">
            <Lock className={fieldIconClass} aria-hidden="true" />
            <input
              id="sign-in-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                clearError("password");
              }}
              aria-invalid={Boolean(fieldErrors.password)}
              placeholder="Enter your password"
              className={`${inputClass} pr-11`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-[6px] p-0.5 text-[#6E6561] transition-colors hover:text-[#231F1E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A]"
            >
              {showPassword ? (
                <EyeOff className="h-[18px] w-[18px]" aria-hidden="true" />
              ) : (
                <Eye className="h-[18px] w-[18px]" aria-hidden="true" />
              )}
            </button>
          </div>
          {fieldErrors.password ? (
            <p role="alert" className={errorClass}>
              {fieldErrors.password}
            </p>
          ) : null}
        </div>

        {/* Primary CTA */}
        <button
          type="submit"
          disabled={submitting}
          className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#9D4E5A] px-6 py-3 font-body text-[15px] font-semibold leading-5 tracking-[0.1px] text-white shadow-sm transition-colors duration-150 hover:bg-[#823B46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : null}
          <span>{submitting ? "Signing In…" : "Sign In"}</span>
        </button>
      </form>

      {/* Divider */}
      <div className="relative flex items-center py-0.5">
        <div className="flex-grow border-t border-[#EAE2D8]" />
        <span className="mx-3 shrink font-body text-sm leading-[21px] text-[#6E6561]">
          or sign in with
        </span>
        <div className="flex-grow border-t border-[#EAE2D8]" />
      </div>

      {/* Google Button */}
      <GoogleButton
        label="Continue with Google"
        onClick={handleGoogle}
        loading={googleLoading}
        disabled={submitting}
      />

      {/* Bottom Helper Link */}
      <p className="pt-1 text-center font-body text-sm leading-[21px] text-[#6E6561]">
        Don&apos;t have an account?{" "}
        <Link
          href={`/sign-up${linkQuery}`}
          className="font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#9D4E5A] transition-colors duration-150 hover:text-[#823B46]"
        >
          Sign Up
        </Link>
      </p>

      <AuthToast toast={toast} onDismiss={dismissToast} />
    </>
  );
}
