"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, Sparkles, X } from "lucide-react";
import ProfileMenu from "@/components/layout/ProfileMenu";
import { fetchCurrentUser } from "@/lib/api/auth";
import { ApiError, AUTH_TOKEN_KEY, clearAuthToken, getAuthToken } from "@/lib/api/http";
import { setAuthUser, useAuthUser } from "@/lib/auth-store";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Browse Services" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const user = useAuthUser();

  // Hydrate the shared auth store on load and keep it in sync across tabs.
  useEffect(() => {
    let active = true;

    const syncFromStorage = () => {
      if (!getAuthToken()) {
        setAuthUser(null);
        return;
      }

      fetchCurrentUser()
        .then((current) => {
          if (active) setAuthUser(current);
        })
        .catch((error) => {
          if (!active) return;
          if (error instanceof ApiError && error.status === 401) {
            clearAuthToken();
          }
          setAuthUser(null);
        });
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === AUTH_TOKEN_KEY) {
        syncFromStorage();
      }
    };

    syncFromStorage();
    window.addEventListener("storage", handleStorage);

    return () => {
      active = false;
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-[#efe8e0] bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f8eaee] text-primary">
            <Sparkles className="h-4 w-4" />
          </span>
          <span className="font-heading text-xl font-bold text-ink">SalonBook</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm transition-colors hover:text-primary ${
                pathname === link.href ? "font-semibold text-ink" : "text-[#5f564f]"
              }`}
            >
              {link.label}
            </Link>
          ))}

          {user ? (
            <ProfileMenu user={user} />
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href="/sign-in"
                className="rounded-full border border-[#e5ddd4] px-5 py-2 text-sm font-medium text-ink transition-colors hover:bg-[#faf7f3]"
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                className="rounded-full bg-primary px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#ab4a5b]"
              >
                Sign Up
              </Link>
            </div>
          )}
        </nav>

        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-[#f5f0ea] md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <nav className="border-t border-[#efe8e0] bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm ${
                  pathname === link.href ? "font-semibold text-ink" : "text-[#5f564f]"
                }`}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}

            {user ? (
              <div className="pt-2">
                <ProfileMenu user={user} onNavigate={() => setOpen(false)} />
              </div>
            ) : (
              <div className="flex flex-col gap-3 pt-2">
                <Link
                  href="/sign-in"
                  className="rounded-full border border-[#e5ddd4] px-5 py-2 text-center text-sm font-medium text-ink"
                  onClick={() => setOpen(false)}
                >
                  Sign In
                </Link>
                <Link
                  href="/sign-up"
                  className="rounded-full bg-primary px-5 py-2 text-center text-sm font-medium text-white"
                  onClick={() => setOpen(false)}
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
