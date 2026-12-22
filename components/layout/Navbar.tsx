"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LayoutDashboard, LogOut, Menu, Sparkles, X } from "lucide-react";
import { fetchCurrentUser, signOut } from "@/lib/api/auth";
import { ApiError, clearAuthToken, getAuthToken } from "@/lib/api/http";
import { setAuthUser, useAuthUser } from "@/lib/auth-store";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Browse Services" },
];

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const user = useAuthUser();

  // Hydrate the shared auth store from the stored token on page load.
  useEffect(() => {
    let active = true;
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

    return () => {
      active = false;
    };
  }, []);

  const handleSignOut = () => {
    signOut();
    setOpen(false);
  };

  const dashboardHref = user?.role === "admin" ? "/admin/dashboard" : "/dashboard";
  const dashboardLabel = user?.role === "admin" ? "Admin Dashboard" : "Customer Dashboard";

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
            <div className="flex items-center gap-3">
              <Link
                href={dashboardHref}
                className="flex items-center gap-2 rounded-full border border-[#e5ddd4] px-3 py-1.5 text-sm font-medium text-ink transition-colors hover:bg-[#faf7f3]"
                title={dashboardLabel}
              >
                <span className="relative flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#f8eaee] text-[11px] font-semibold uppercase text-primary">
                  {initialsOf(user.name)}
                  {user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element -- external avatar URL (ImgBB / Google)
                    <img
                      src={user.image}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 h-full w-full object-cover"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  ) : null}
                </span>
                <span className="max-w-[110px] truncate">{user.name.split(/\s+/)[0] || "Dashboard"}</span>
                <span className="sr-only">— {dashboardLabel}</span>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#ab4a5b]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign Out
              </button>
            </div>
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
              <div className="flex flex-col gap-3 pt-2">
                <div className="flex items-center gap-2 text-sm text-[#5f564f]">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#f8eaee] text-xs font-semibold uppercase text-primary">
                    {initialsOf(user.name)}
                  </span>
                  <span className="truncate font-medium text-ink">{user.name}</span>
                </div>
                <Link
                  href={dashboardHref}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#e5ddd4] px-5 py-2 text-center text-sm font-medium text-ink"
                  onClick={() => setOpen(false)}
                >
                  <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                  {dashboardLabel}
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-2 text-center text-sm font-medium text-white"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sign Out
                </button>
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
