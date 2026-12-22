import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ServicesBrowser from "@/components/services/ServicesBrowser";
import ServicesSkeleton from "@/components/services/ServicesSkeleton";

export const metadata: Metadata = {
  title: "Browse Services — SalonBook",
  description:
    "Browse active salon treatments, filter by category, and compare prices to find your perfect session.",
};

export default function ServicesPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        {/* Compact page header band */}
        <section
          aria-labelledby="page-title"
          className="border-b border-[#EAE2D8] bg-[#F3ECE3] py-10 md:py-12"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 font-body text-sm font-medium text-[#6E6561]"
            >
              <Link
                href="/"
                className="transition-colors duration-150 hover:text-[#9D4E5A]"
              >
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-[#231F1E]">Browse Services</span>
            </nav>

            <h1
              id="page-title"
              className="mt-3 font-heading text-[28px] font-semibold leading-9 text-[#231F1E] sm:text-[36px] sm:leading-[44px]"
            >
              Explore Our Salon Services
            </h1>

            <p className="mt-3 max-w-2xl font-body text-base leading-6 text-[#6E6561]">
              Browse active treatments, filter by category, and compare prices to find
              your perfect session.
            </p>
          </div>
        </section>

        {/* Search, filter & sort toolbar + services catalog */}
        <section
          id="catalog"
          aria-label="Salon services catalog"
          className="bg-[#FAF7F2] py-10 md:py-14"
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:px-6">
            <Suspense fallback={<ServicesSkeleton count={6} />}>
              <ServicesBrowser />
            </Suspense>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
