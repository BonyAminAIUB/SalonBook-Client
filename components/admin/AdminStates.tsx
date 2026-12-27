"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { AlertCircle, Inbox, RefreshCw } from "lucide-react";

const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-full bg-[#9D4E5A] px-5 py-2.5 font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-white transition-colors hover:bg-[#823B46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2";

const outlineButton =
  "inline-flex items-center justify-center gap-2 rounded-full border border-[#EAE2D8] bg-white px-5 py-2.5 font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#231F1E] transition-colors hover:border-[#9D4E5A] hover:text-[#9D4E5A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2";

/** Inline error card with auth-aware recovery actions for admin pages. */
export function AdminErrorState({
  title = "We couldn't load this page",
  message,
  onRetry,
  requiresSignIn = false,
  requiresAdmin = false,
  signInCallback = "/admin/dashboard",
  secondaryHref,
  secondaryLabel,
}: {
  title?: string;
  message: string;
  onRetry: () => void;
  requiresSignIn?: boolean;
  requiresAdmin?: boolean;
  signInCallback?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-4 rounded-[16px] border border-[#EAE2D8] bg-white p-8 text-center shadow-sm sm:p-10"
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#BA1A1A]/10 text-[#BA1A1A]">
        <AlertCircle className="h-6 w-6" aria-hidden="true" />
      </span>
      <div className="flex flex-col gap-1">
        <h2 className="font-heading text-[22px] font-semibold leading-[30px] text-[#231F1E]">
          {title}
        </h2>
        <p className="mx-auto max-w-md font-body text-sm leading-[21px] text-[#6E6561]">
          {message}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        {requiresSignIn ? (
          <Link
            href={`/sign-in?callbackUrl=${encodeURIComponent(signInCallback)}`}
            className={primaryButton}
          >
            Sign In Again
          </Link>
        ) : requiresAdmin ? (
          <Link href="/dashboard" className={primaryButton}>
            Go to Customer Dashboard
          </Link>
        ) : (
          <button type="button" onClick={onRetry} className={primaryButton}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Try Again</span>
          </button>
        )}
        {secondaryHref && secondaryLabel ? (
          <Link href={secondaryHref} className={outlineButton}>
            {secondaryLabel}
          </Link>
        ) : null}
      </div>
    </div>
  );
}

/** Friendly empty state used inside admin table cards. */
export function AdminEmptyState({
  title,
  message,
  icon,
  children,
}: {
  title: string;
  message: string;
  icon?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-4 px-6 py-12 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F3ECE3] text-[#9D4E5A]">
        {icon ?? <Inbox className="h-7 w-7" aria-hidden="true" />}
      </span>
      <div className="flex flex-col gap-1">
        <h3 className="font-heading text-[22px] font-semibold leading-[30px] text-[#231F1E]">
          {title}
        </h3>
        <p className="mx-auto max-w-sm font-body text-sm leading-[21px] text-[#6E6561]">
          {message}
        </p>
      </div>
      {children ? (
        <div className="flex flex-wrap items-center justify-center gap-3">{children}</div>
      ) : null}
    </div>
  );
}
