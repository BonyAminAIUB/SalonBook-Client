"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CircleX, RefreshCw } from "lucide-react";
import ServiceCard from "@/components/services/ServiceCard";
import ServicesSkeleton from "@/components/services/ServicesSkeleton";
import { fetchServices, ServicesApiError } from "@/lib/api/services";
import type { Service } from "@/lib/data/services";

const FEATURED_LIMIT = 6;

/**
 * Home page featured grid — loads up to 6 active services from the Express API
 * (MongoDB), with loading, error/retry, and empty states.
 */
export default function FeaturedServices() {
  const [services, setServices] = useState<Service[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    (async () => {
      try {
        setError(null);
        const list = await fetchServices(
          { status: "active" },
          { signal: controller.signal }
        );
        if (!active) return;
        setServices(list);
      } catch (requestError) {
        if (!active || controller.signal.aborted) return;
        setError(
          requestError instanceof ServicesApiError
            ? requestError.message
            : "Something went wrong while loading featured services."
        );
      }
    })();

    return () => {
      active = false;
      controller.abort();
    };
  }, [refreshToken]);

  const retry = useCallback(() => {
    setError(null);
    setRefreshToken((token) => token + 1);
  }, []);

  const featured = services ? services.slice(0, FEATURED_LIMIT) : [];

  return (
    <section className="bg-cream py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-heading text-3xl font-semibold text-ink sm:text-4xl">
              Featured Salon Services
            </h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-[#7b7169]">
              Signature treatments curated from top boutique studios, ready for instant
              online booking.
            </p>
          </div>
          <Link
            href="/services"
            className="flex w-fit items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            View All Services
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10">
          {services === null && !error ? <ServicesSkeleton count={6} /> : null}

          {services === null && error ? (
            <div
              role="alert"
              className="rounded-xl border border-[#EAE2D8] bg-white px-6 py-14 text-center shadow-[0_1px_3px_rgba(34,29,26,0.05)]"
            >
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FFECED] text-[#BA1A1A]">
                <CircleX className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-body text-lg font-semibold text-[#231F1E]">
                We couldn&apos;t load featured services
              </h3>
              <p className="mx-auto mt-2 max-w-md font-body text-sm leading-6 text-[#6E6561]">
                {error}
              </p>
              <button
                type="button"
                onClick={retry}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#9D4E5A] px-6 py-2.5 font-body text-sm font-semibold text-white transition-colors hover:bg-[#823B46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Try Again
              </button>
            </div>
          ) : null}

          {services !== null && featured.length === 0 ? (
            <div className="rounded-xl border border-[#EAE2D8] bg-white px-6 py-14 text-center shadow-[0_1px_3px_rgba(34,29,26,0.05)]">
              <h3 className="font-body text-lg font-semibold text-[#231F1E]">
                No featured services available yet
              </h3>
              <p className="mx-auto mt-2 max-w-md font-body text-sm leading-6 text-[#6E6561]">
                Our active services will appear here once the salon publishes them.
              </p>
              <Link
                href="/services"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#9D4E5A] px-6 py-2.5 font-body text-sm font-semibold text-white transition-colors hover:bg-[#823B46]"
              >
                Browse Services
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ) : null}

          {services !== null && featured.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
