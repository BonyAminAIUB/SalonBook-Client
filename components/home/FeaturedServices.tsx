import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ServiceCard from "@/components/services/ServiceCard";
import { services } from "@/lib/data/services";

export default function FeaturedServices() {
  const featured = services.filter((service) => service.status === "active").slice(0, 6);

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

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      </div>
    </section>
  );
}
