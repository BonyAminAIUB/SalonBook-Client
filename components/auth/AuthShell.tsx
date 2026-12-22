"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";

/** Stitch mockup hero image (login-gated; a dark gradient is the fallback). */
const HERO_IMAGE =
  "https://lh3.googleusercontent.com/aida/ALJJyrChE8m2Uyp9uG-Jtj4vo1OkTC4gLG_LHrk8U5T-pp7EULZVkPjs6-1evV7Apef93OgZtxL7spzpS4oox2mVQQz3SFCYEEAahO4CREblkT9C7oMSZlbtfA6GlhnaLsCsj3uEhdkORXFtSARqJruDXJR0dgw8gU6tJvRp_PIGSw541phPipNhsu1B8igwcbsA6KrOypPbXf-0QxuVm8F1RS6vJgUJ0v8oxOByt7JoWU5PTQnZc6ynVgShfhMatIA";

const BENEFITS = [
  "Browse & request appointments online",
  "Track confirmation status in real time",
  "Secure Stripe checkout after confirmation",
];

function BrandMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        d="M16 4C13.2 8.2 12 12.2 12 16C12 19.8 13.8 23.2 16 25C18.2 23.2 20 19.8 20 16C20 12.2 18.8 8.2 16 4Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M16 25C11.5 23.8 7.6 20.6 6 15.5C9.8 15.2 13 16.8 16 20.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 25C20.5 23.8 24.4 20.6 26 15.5C22.2 15.2 19 16.8 16 20.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="27.5" r="1.25" fill="currentColor" />
    </svg>
  );
}

/**
 * Split-screen auth layout from the Stitch Sign Up mockup: brand showcase on
 * the left, elevated white card on the right. Shared by Sign In and Sign Up.
 */
export default function AuthShell({ children }: { children: ReactNode }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div className="grid min-h-screen grid-cols-1 bg-[#FAF7F2] font-body text-[#231F1E] lg:grid-cols-2">
      {/* Left panel — brand visual showcase */}
      <section
        aria-label="SalonBook Brand Showcase"
        className="relative hidden flex-col justify-between overflow-hidden bg-[#231F1E] p-12 lg:flex"
      >
        {!imageFailed ? (
          // eslint-disable-next-line @next/next/no-img-element -- external Stitch hero, gated URL falls back to gradient
          <img
            src={HERO_IMAGE}
            alt="Serene luxury salon and spa treatment lounge"
            className="absolute inset-0 h-full w-full object-cover object-center"
            onError={() => setImageFailed(true)}
          />
        ) : null}
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#231F1E]/95 via-[#231F1E]/65 to-[#231F1E]/80"
          aria-hidden="true"
        />

        <div className="relative z-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF7F2]"
          >
            <BrandMark className="h-8 w-8 shrink-0 text-[#C8A26A]" />
            <span className="font-heading text-[22px] font-semibold leading-[30px] tracking-tight text-[#FAF7F2]">
              SalonBook
            </span>
          </Link>
        </div>

        <div className="relative z-10 flex max-w-md flex-col gap-6">
          <h2 className="text-balance font-heading text-[36px] font-semibold leading-[44px] tracking-[-0.25px] text-[#FAF7F2]">
            Your Personal Salon Experience Starts Here
          </h2>
          <ul className="flex flex-col gap-4">
            {BENEFITS.map((benefit) => (
              <li key={benefit} className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[#C8A26A]" aria-hidden="true" />
                <span className="font-body text-base leading-6 text-[#FAF7F2]/95">{benefit}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Right panel — auth card */}
      <main className="flex flex-col justify-between bg-[#FAF7F2] px-6 py-6 sm:px-10 md:py-8">
        <div className="flex w-full items-center justify-between gap-4 lg:justify-end">
          <Link href="/" className="inline-flex items-center gap-2 lg:hidden">
            <BrandMark className="h-7 w-7 shrink-0 text-[#C8A26A]" />
            <span className="font-heading text-[22px] font-semibold leading-[30px] text-[#231F1E]">
              SalonBook
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1 font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#6E6561] transition-colors duration-150 hover:text-[#9D4E5A]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </div>

        <div className="my-auto flex justify-center py-6">
          <div className="flex w-full max-w-md flex-col gap-4 rounded-[16px] border border-[#EAE2D8] bg-white p-6 shadow-sm sm:p-8">
            {children}
          </div>
        </div>

        <div className="text-center lg:text-right">
          <p className="font-body text-sm leading-[21px] text-[#6E6561]">© 2026 SalonBook</p>
        </div>
      </main>
    </div>
  );
}
