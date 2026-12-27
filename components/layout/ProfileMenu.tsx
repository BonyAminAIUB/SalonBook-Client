"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, LayoutDashboard, LogOut } from "lucide-react";
import { signOut, type AuthUser } from "@/lib/api/auth";
import { initialsOf } from "@/lib/dashboard/format";

/**
 * Authenticated navbar profile dropdown:
 * shows the signed-in user's full name, a role-aware Dashboard link, and Logout.
 * Closes on outside click, Escape, or navigation.
 */
export default function ProfileMenu({
  user,
  onNavigate,
}: {
  user: AuthUser;
  onNavigate?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const dashboardHref = user.role === "admin" ? "/admin/dashboard" : "/dashboard";
  const dashboardLabel = user.role === "admin" ? "Admin Dashboard" : "Dashboard";
  const firstName = user.name.trim().split(/\s+/)[0] || "Account";

  const handleLogout = () => {
    setOpen(false);
    onNavigate?.();
    signOut();
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Open profile menu for ${user.name || "account"}`}
        className="flex items-center gap-2 rounded-full border border-[#e5ddd4] px-2.5 py-1.5 text-sm font-medium text-ink transition-colors hover:bg-[#faf7f3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A]"
      >
        <span className="relative flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#f8eaee] text-[11px] font-semibold uppercase text-primary">
          {initialsOf(user.name)}
          {user.image && !avatarFailed ? (
            // eslint-disable-next-line @next/next/no-img-element -- external avatar URL (ImgBB / Google)
            <img
              src={user.image}
              alt=""
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover"
              onError={() => setAvatarFailed(true)}
            />
          ) : null}
        </span>
        <span className="max-w-[110px] truncate">{firstName}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#6E6561] transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          role="menu"
          aria-label="Profile menu"
          className="absolute right-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-xl border border-[#EAE2D8] bg-white shadow-[0_10px_30px_rgba(34,29,26,0.15)]"
        >
          <div className="border-b border-[#EAE2D8] bg-[#FAF7F2] px-4 py-3">
            <p className="truncate font-body text-sm font-semibold text-[#231F1E]">
              {user.name || "SalonBook user"}
            </p>
            <p className="truncate font-body text-xs text-[#6E6561]">{user.email}</p>
          </div>

          <div className="p-1.5">
            <Link
              href={dashboardHref}
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onNavigate?.();
              }}
              className="flex items-center gap-2 rounded-[10px] px-3 py-2 font-body text-sm font-medium text-[#231F1E] transition-colors hover:bg-[#F3ECE3] hover:text-[#9D4E5A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A]"
            >
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              {dashboardLabel}
            </Link>

            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              className="flex w-full items-center gap-2 rounded-[10px] px-3 py-2 text-left font-body text-sm font-medium text-[#9D4E5A] transition-colors hover:bg-[#FFECED] hover:text-[#823B46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Logout
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
