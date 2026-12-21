import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden">
      <Image
        src="/images/hero-salon.jpg"
        alt="Elegant SalonBook salon interior"
        fill
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-black/30" />

      <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-32">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-medium text-white backdrop-blur">
          <Sparkles className="h-3.5 w-3.5 text-[#e9c7a0]" />
          Your Beauty &amp; Wellness Destination
        </span>

        <h1 className="mt-6 max-w-2xl font-heading text-4xl leading-[1.1] text-white sm:text-5xl md:text-6xl">
          Effortless Salon Booking,
          <br />
          Crafted Around You
        </h1>

        <p className="mt-5 max-w-xl text-sm leading-6 text-white/80 sm:text-base sm:leading-7">
          Discover top-rated hair, skin, makeup, and spa treatments. Explore services,
          pick your preferred time slot, and book your appointment online in seconds.
        </p>

        <Link
          href="/services"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#ab4a5b]"
        >
          Explore Salon Services
          <ArrowRight className="h-4 w-4" />
        </Link>

        <p className="mt-6 text-xs text-white/60">
          Trusted treatments • Instant requests • Secure Stripe payments
        </p>
      </div>
    </section>
  );
}
