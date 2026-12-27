"use client";

import { useEffect } from "react";
import Link from "next/link";
import "./globals.css";

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-screen bg-[#FAF7F2] font-sans text-[#231F1E] antialiased">
        <title>Something went wrong — SalonBook</title>
        <main className="flex min-h-screen items-center justify-center px-4 py-16">
          <section className="w-full max-w-lg rounded-2xl border border-[#EAE2D8] bg-white p-8 text-center shadow-sm sm:p-10">
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.8px] text-[#9D4E5A]">
              SalonBook
            </p>
            <h1 className="mt-2 text-2xl font-semibold text-[#231F1E] sm:text-3xl">
              Something went wrong
            </h1>
            <p className="mt-3 text-sm leading-6 text-[#6E6561]">
              The application ran into an unexpected error. Please try again, or reload the
              page to get back to booking.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => retry()}
                className="inline-flex items-center justify-center rounded-full bg-[#9D4E5A] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#823B46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2"
              >
                Try Again
              </button>
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-full border border-[#EAE2D8] bg-white px-6 py-3 text-sm font-semibold text-[#231F1E] transition-colors hover:border-[#9D4E5A] hover:text-[#9D4E5A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2"
              >
                Back to Home
              </Link>
            </div>
          </section>
        </main>
      </body>
    </html>
  );
}
