import Link from "next/link";
import { Mail, MapPin, Phone, Sparkles } from "lucide-react";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedinIcon,
  XIcon,
} from "@/components/icons/social-icons";

const navigationLinks = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Browse Services" },
  { href: "/sign-in", label: "Sign In" },
  { href: "/sign-up", label: "Sign Up" },
  { href: "/dashboard", label: "Customer Dashboard" },
];

const socialLinks = [
  { href: "https://facebook.com", label: "Facebook", Icon: FacebookIcon },
  { href: "https://instagram.com", label: "Instagram", Icon: InstagramIcon },
  { href: "https://x.com", label: "X", Icon: XIcon },
  { href: "https://linkedin.com", label: "LinkedIn", Icon: LinkedinIcon },
];

export default function Footer() {
  return (
    <footer className="bg-ink text-[#b7ada4]">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#3a2c2c] text-primary">
                <Sparkles className="h-4 w-4" />
              </span>
              <span className="font-heading text-xl font-bold text-white">SalonBook</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-6">
              Boutique salon appointments, thoughtfully scheduled. Discover curated beauty
              and wellness care with effortless online booking.
            </p>
            <div className="mt-5 flex items-center gap-3">
              {socialLinks.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-[#b7ada4] transition-colors hover:border-primary hover:text-white"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-white">
              Navigation
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              {navigationLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="transition-colors hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-white">
              Contact
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a
                  href="mailto:hello@salonbook.com"
                  className="flex items-center gap-2 transition-colors hover:text-white"
                >
                  <Mail className="h-4 w-4 shrink-0 text-primary" />
                  hello@salonbook.com
                </a>
              </li>
              <li>
                <a
                  href="tel:+15552345678"
                  className="flex items-center gap-2 transition-colors hover:text-white"
                >
                  <Phone className="h-4 w-4 shrink-0 text-primary" />
                  +1 (555) 234-5678
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-white">
              Salon Address &amp; Hours
            </h3>
            <address className="mt-4 space-y-3 text-sm not-italic">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>
                  428 Mercer Atelier Row, Suite 2B
                  <br />
                  New York, NY 10013
                </span>
              </p>
              <p className="pl-6">Mon–Sat: 9:00 AM – 8:00 PM</p>
              <p className="pl-6">Sun: 10:00 AM – 6:00 PM</p>
            </address>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 text-center text-xs sm:text-left">
          © 2026 SalonBook. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
