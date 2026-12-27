"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Home, RefreshCw, TriangleAlert } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

function errorDigest(error: unknown): string | null {
  if (error && typeof error === "object" && "digest" in error) {
    const digest = (error as { digest?: unknown }).digest;
    return typeof digest === "string" && digest ? digest : null;
  }
  return null;
}

export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest = errorDigest(error);

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-[#FAF7F2]">
        <section className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center sm:px-6">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FFECED] text-[#BA1A1A]">
            <TriangleAlert className="h-8 w-8" aria-hidden="true" />
          </span>
          <p className="mt-6 font-body text-xs font-semibold uppercase tracking-[0.8px] text-[#9D4E5A]">
            Something went wrong
          </p>
          <h1 className="mt-2 font-heading text-3xl font-semibold text-[#231F1E] sm:text-4xl">
            We hit an unexpected error
          </h1>
          <p className="mt-3 max-w-md font-body text-sm leading-6 text-[#6E6561]">
            Please try again. If the problem keeps happening, head back to the home page
            and start a fresh booking.
          </p>
          {digest ? (
            <p className="mt-3 font-body text-xs text-[#6E6561]">
              Error reference: <span className="font-semibold text-[#231F1E]">{digest}</span>
            </p>
          ) : null}
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => retry()}
              className="inline-flex items-center gap-2 rounded-full bg-[#9D4E5A] px-6 py-3 font-body text-sm font-semibold text-white transition-colors hover:bg-[#823B46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Try Again
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-[#EAE2D8] bg-white px-6 py-3 font-body text-sm font-semibold text-[#231F1E] transition-colors hover:border-[#9D4E5A] hover:text-[#9D4E5A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              Back to Home
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
