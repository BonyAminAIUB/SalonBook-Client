"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Clock, Sparkles } from "lucide-react";
import type { ServiceCardData } from "@/lib/data/services";

/**
 * Shared service card (Stitch "Browse Services" design).
 * Used by the home page featured grid and the `/services` catalog.
 */
export default function ServiceCard({ service }: { service: ServiceCardData }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#EAE2D8] bg-white shadow-[0_1px_3px_rgba(34,29,26,0.05)] transition-transform duration-200 ease-[cubic-bezier(0.2,0,0,1)] hover:-translate-y-0.5">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F3ECE3]">
        {imageFailed || !service.image ? (
          // Placeholder shown when the remote photo is missing or cannot be loaded
          // (the temporary Stitch URLs are login-gated — swap in ImgBB links).
          <div
            role="img"
            aria-label={service.serviceName}
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#F3ECE3] text-[#C8A26A]"
          >
            <Sparkles className="h-7 w-7" aria-hidden="true" />
            <span className="font-body text-xs font-semibold text-[#6E6561]">
              {service.category}
            </span>
          </div>
        ) : (
          <Image
            src={service.image}
            alt={service.serviceName}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-200 ease-[cubic-bezier(0.2,0,0,1)] group-hover:scale-105"
            onError={() => setImageFailed(true)}
          />
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-6">
        <div>
          <span className="inline-flex w-fit items-center rounded-full border border-[#EAE2D8] bg-[#F3ECE3] px-3 py-1 font-body text-xs font-semibold text-[#231F1E]">
            {service.category}
          </span>
        </div>

        <h3 className="font-body text-xl font-semibold leading-7 text-[#231F1E]">
          {service.serviceName}
        </h3>

        <div className="flex items-center justify-between gap-4 border-b border-[#EAE2D8] py-1">
          <span className="font-body text-xl font-semibold tabular-nums text-[#9D4E5A]">
            ${service.price}
          </span>
          <span className="inline-flex items-center gap-1 font-body text-sm tabular-nums text-[#6E6561]">
            <Clock className="h-4 w-4 text-[#C8A26A]" aria-hidden="true" />
            {service.duration} min
          </span>
        </div>

        <p className="line-clamp-2 font-body text-sm leading-6 text-[#6E6561]">
          {service.description}
        </p>
      </div>

      <footer className="px-6 pb-6 pt-1">
        <Link
          href={`/services/${service.id}`}
          className="block w-full rounded-full border border-[#9D4E5A] bg-white px-6 py-2.5 text-center font-body text-sm font-semibold text-[#9D4E5A] transition-colors duration-150 ease-out hover:bg-[#9D4E5A] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2"
        >
          View Details
        </Link>
      </footer>
    </article>
  );
}
