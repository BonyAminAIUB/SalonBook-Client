import Link from "next/link";
import { ArrowRight, Home, SearchX } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-[#FAF7F2]">
        <section className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center sm:px-6">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F8EAEE] text-[#9D4E5A]">
            <SearchX className="h-8 w-8" aria-hidden="true" />
          </span>
          <p className="mt-6 font-body text-xs font-semibold uppercase tracking-[0.8px] text-[#9D4E5A]">
            404 — Page Not Found
          </p>
          <h1 className="mt-2 font-heading text-3xl font-semibold text-[#231F1E] sm:text-4xl">
            We couldn&apos;t find that page
          </h1>
          <p className="mt-3 max-w-md font-body text-sm leading-6 text-[#6E6561]">
            The link may be broken, or the page may have been moved. Let&apos;s get you
            back to booking your next salon appointment.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full bg-[#9D4E5A] px-6 py-3 font-body text-sm font-semibold text-white transition-colors hover:bg-[#823B46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              Back to Home
            </Link>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-full border border-[#EAE2D8] bg-white px-6 py-3 font-body text-sm font-semibold text-[#231F1E] transition-colors hover:border-[#9D4E5A] hover:text-[#9D4E5A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2"
            >
              Browse Services
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
