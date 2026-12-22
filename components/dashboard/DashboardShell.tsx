"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertCircle,
  CalendarDays,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { fetchCurrentUser, signOut, type AuthUser } from "@/lib/api/auth";
import { ApiError, clearAuthToken, getAuthToken } from "@/lib/api/http";
import { setAuthUser, useAuthUser } from "@/lib/auth-store";
import { initialsOf } from "@/lib/dashboard/format";

type GuardStatus = "checking" | "redirecting" | "ready" | "blocked" | "error";

type DashboardContextValue = { user: AuthUser };

const DashboardContext = createContext<DashboardContextValue | null>(null);

/** Signed-in customer for pages rendered inside `DashboardShell`. */
export function useDashboardUser(): AuthUser {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error("useDashboardUser must be used within DashboardShell");
  }
  return context.user;
}

/* ---------------------------------- brand ---------------------------------- */

function BrandMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        d="M16 4C13.2 8.2 12 12.2 12 16C12 19.8 13.8 23.2 16 25C18.2 23.2 20 19.8 20 16C20 12.2 18.8 8.2 16 4Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M16 25C11.5 23.8 7.6 20.6 6 15.5C9.8 15.2 13 16.8 16 20.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 25C20.5 23.8 24.4 20.6 26 15.5C22.2 15.2 19 16.8 16 20.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="27.5" r="1.25" fill="currentColor" />
    </svg>
  );
}

/* ------------------------------ navigation meta ----------------------------- */

const PRIMARY_NAV: {
  href: string;
  label: string;
  icon: LucideIcon;
  isActive: (pathname: string) => boolean;
}[] = [
  {
    href: "/dashboard",
    label: "Overview",
    icon: LayoutDashboard,
    isActive: (pathname) => pathname === "/dashboard",
  },
  {
    href: "/dashboard/appointments",
    label: "My Appointments",
    icon: CalendarDays,
    isActive: (pathname) => pathname.startsWith("/dashboard/appointments"),
  },
  {
    href: "/dashboard/profile",
    label: "My Profile",
    icon: UserRound,
    isActive: (pathname) => pathname.startsWith("/dashboard/profile"),
  },
];

const SECONDARY_LINKS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/services", label: "Browse Services", icon: Sparkles },
  { href: "/", label: "Back to Home", icon: Home },
];

function primaryNavClass(active: boolean): string {
  return `flex items-center gap-2 rounded-[10px] px-3.5 py-2.5 font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] ${
    active
      ? "bg-[#FFECED] text-[#9D4E5A]"
      : "text-[#6E6561] hover:bg-[#F3ECE3] hover:text-[#231F1E]"
  }`;
}

const secondaryNavClass =
  "flex items-center gap-2 rounded-[10px] px-3.5 py-2 font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#6E6561] transition-colors duration-150 hover:bg-[#F3ECE3] hover:text-[#9D4E5A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A]";

/* --------------------------------- helpers --------------------------------- */

function UserAvatar({ user, className }: { user: AuthUser; className: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <span
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#F8EAEE] font-body text-xs font-semibold uppercase text-[#9D4E5A] ${className}`}
    >
      {initialsOf(user.name)}
      {user.image && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element -- external avatar URL (ImgBB / Google)
        <img
          src={user.image}
          alt=""
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : null}
    </span>
  );
}

function DashboardLoadingState() {
  const bone = "animate-pulse rounded-[10px] bg-[#F3ECE3] motion-reduce:animate-none";

  return (
    <div role="status" aria-live="polite" className="flex min-h-screen bg-[#FAF7F2] font-body">
      <span className="sr-only">Loading your dashboard…</span>

      <aside
        aria-hidden="true"
        className="hidden w-64 shrink-0 flex-col justify-between border-r border-[#EAE2D8] bg-white p-6 lg:flex"
      >
        <div className="flex flex-col gap-8">
          <div className="flex items-center justify-between gap-2">
            <div className={`${bone} h-7 w-32`} />
            <div className={`${bone} h-5 w-16 rounded-full`} />
          </div>
          <div className="flex flex-col gap-2">
            {[0, 1, 2].map((item) => (
              <div key={item} className={`${bone} h-10 w-full`} />
            ))}
          </div>
          <div className="flex flex-col gap-2 border-t border-[#EAE2D8] pt-6">
            {[0, 1].map((item) => (
              <div key={item} className={`${bone} h-9 w-full`} />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2 border-t border-[#EAE2D8] pt-6">
          <div className={`${bone} h-16 w-full rounded-[12px]`} />
          <div className={`${bone} h-9 w-full rounded-full`} />
        </div>
      </aside>

      <div
        aria-hidden="true"
        className="flex min-w-0 flex-1 flex-col gap-8 px-6 py-8 md:px-10 md:py-10"
      >
        <div className="flex flex-col gap-3">
          <div className={`${bone} h-9 w-64 max-w-full`} />
          <div className={`${bone} h-5 w-80 max-w-full`} />
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-[132px] animate-pulse rounded-[16px] border border-[#EAE2D8] bg-white motion-reduce:animate-none"
            />
          ))}
        </div>
        <div className="h-80 animate-pulse rounded-[16px] border border-[#EAE2D8] bg-white motion-reduce:animate-none" />
      </div>
    </div>
  );
}

function CenteredStatusCard({
  icon,
  title,
  description,
  children,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF7F2] px-4 py-10 font-body text-[#231F1E]">
      <div className="w-full max-w-md rounded-[16px] border border-[#EAE2D8] bg-white p-8 text-center shadow-sm">
        {icon}
        <h1 className="mt-4 font-heading text-[24px] font-semibold leading-8 text-[#231F1E]">
          {title}
        </h1>
        <p className="mt-2 font-body text-sm leading-[21px] text-[#6E6561]">{description}</p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">{children}</div>
      </div>
    </div>
  );
}

const primaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-full bg-[#9D4E5A] px-5 py-2.5 font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-white transition-colors duration-150 hover:bg-[#823B46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70";

const outlineButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-full border border-[#EAE2D8] bg-white px-5 py-2.5 font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#231F1E] transition-colors duration-150 hover:border-[#9D4E5A] hover:text-[#9D4E5A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2";

/* ---------------------------------- shell ---------------------------------- */

/**
 * Shared Customer Dashboard chrome: Stitch sidebar (desktop), mobile drawer,
 * plus client-side route protection:
 *  - no session -> /sign-in?callbackUrl=<current path>
 *  - admin      -> /admin/dashboard
 *  - blocked    -> blocked screen (dashboard content never renders)
 */
export default function DashboardShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname() || "/dashboard";
  const storeUser = useAuthUser();

  const [status, setStatus] = useState<GuardStatus>("checking");
  const [verifiedUser, setVerifiedUser] = useState<AuthUser | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [authVersion, setAuthVersion] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);

  const user = storeUser ?? verifiedUser;

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    (async () => {
      const currentCallback = `${window.location.pathname}${window.location.search}`;
      const redirectToSignIn = () => {
        router.replace(`/sign-in?callbackUrl=${encodeURIComponent(currentCallback)}`);
      };

      if (!getAuthToken()) {
        if (active) redirectToSignIn();
        return;
      }

      try {
        const current = await fetchCurrentUser({ signal: controller.signal });
        if (!active) return;

        setAuthUser(current);
        setVerifiedUser(current);
        setErrorMessage("");

        if (current.role === "admin") {
          setStatus("redirecting");
          router.replace("/admin/dashboard");
          return;
        }
        if (current.isBlocked) {
          setStatus("blocked");
          return;
        }
        setStatus("ready");
      } catch (error) {
        if (!active || controller.signal.aborted) return;

        if (error instanceof ApiError && error.status === 401) {
          clearAuthToken();
          setAuthUser(null);
          redirectToSignIn();
          return;
        }

        setErrorMessage(
          error instanceof ApiError
            ? error.message
            : "Something went wrong while checking your session."
        );
        setStatus("error");
      }
    })();

    return () => {
      active = false;
      controller.abort();
    };
  }, [router, authVersion]);

  const retry = useCallback(() => {
    setErrorMessage("");
    setStatus("checking");
    setAuthVersion((value) => value + 1);
  }, []);

  const handleLogout = useCallback(() => {
    signOut();
    setMobileOpen(false);
    router.replace("/");
    router.refresh();
  }, [router]);

  /* ------------------------------ guard states ----------------------------- */

  if (status === "checking" || status === "redirecting") {
    return <DashboardLoadingState />;
  }

  if (status === "error") {
    return (
      <CenteredStatusCard
        icon={
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#BA1A1A]/10 text-[#BA1A1A]">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </span>
        }
        title="We couldn't load your dashboard"
        description={errorMessage || "Please check your connection and try again."}
      >
        <button type="button" onClick={retry} className={primaryButtonClass}>
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>Try Again</span>
        </button>
        <Link href="/" className={outlineButtonClass}>
          Back to Home
        </Link>
      </CenteredStatusCard>
    );
  }

  if (status === "blocked") {
    return (
      <CenteredStatusCard
        icon={
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#BA1A1A]/10 text-[#BA1A1A]">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </span>
        }
        title="Account blocked"
        description="Your SalonBook account has been blocked, so the customer dashboard isn't available. Please contact the salon to reactivate your account."
      >
        <button type="button" onClick={handleLogout} className={primaryButtonClass}>
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Logout</span>
        </button>
        <Link href="/" className={outlineButtonClass}>
          Back to Home
        </Link>
      </CenteredStatusCard>
    );
  }

  if (!user) {
    return <DashboardLoadingState />;
  }

  /* ------------------------------ ready layout ----------------------------- */

  return (
    <DashboardContext.Provider value={{ user }}>
      <div className="flex min-h-screen flex-col bg-[#FAF7F2] font-body text-[#231F1E] lg:flex-row">
        {/* Desktop sidebar */}
        <aside
          aria-label="Customer Sidebar Navigation"
          className="hidden w-64 shrink-0 flex-col justify-between border-r border-[#EAE2D8] bg-white p-6 lg:sticky lg:top-0 lg:flex lg:h-screen lg:overflow-y-auto"
        >
          <div className="flex flex-col gap-8">
            {/* Brand + role badge */}
            <div className="flex items-center justify-between gap-2">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A]"
              >
                <BrandMark className="h-7 w-7 shrink-0 text-[#C8A26A]" />
                <span className="font-heading text-[22px] font-semibold leading-[30px] tracking-tight text-[#231F1E]">
                  SalonBook
                </span>
              </Link>
              <span className="rounded-full border border-[#EAE2D8] bg-[#F3ECE3] px-2.5 py-0.5 font-body text-[12px] font-semibold leading-4 tracking-[0.4px] text-[#6E6561]">
                Customer
              </span>
            </div>

            {/* Primary navigation */}
            <nav aria-label="Dashboard Navigation" className="flex flex-col gap-1">
              {PRIMARY_NAV.map((item) => {
                const active = item.isActive(pathname);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={primaryNavClass(active)}
                  >
                    <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Divider + secondary links */}
            <div className="flex flex-col gap-1 border-t border-[#EAE2D8] pt-6">
              {SECONDARY_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link key={item.href} href={item.href} className={secondaryNavClass}>
                    <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* User card + logout */}
          <div id="profile-footer" className="flex flex-col gap-2 border-t border-[#EAE2D8] pt-6">
            <div className="flex items-center gap-2 rounded-[12px] border border-[#EAE2D8] bg-[#FAF7F2] p-3">
              <UserAvatar user={user} className="h-10 w-10" />
              <div className="min-w-0">
                <p className="truncate font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#231F1E]">
                  {user.name || "Customer"}
                </p>
                <p className="truncate font-body text-[12px] leading-4 tracking-[0.4px] text-[#6E6561]">
                  {user.email}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center justify-center gap-1 rounded-full border border-[#EAE2D8] bg-white px-4 py-2 font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#6E6561] transition-colors duration-150 hover:border-[#9D4E5A] hover:text-[#9D4E5A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </aside>

        {/* Mobile top bar + drawer */}
        <header className="sticky top-0 z-40 w-full border-b border-[#EAE2D8] bg-white lg:hidden">
          <div className="flex items-center justify-between gap-4 px-6 py-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A]"
            >
              <BrandMark className="h-7 w-7 shrink-0 text-[#C8A26A]" />
              <span className="font-heading text-[22px] font-semibold leading-[30px] tracking-tight text-[#231F1E]">
                SalonBook
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((value) => !value)}
              aria-label={mobileOpen ? "Close dashboard menu" : "Open dashboard menu"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-sidebar-drawer"
              className="inline-flex items-center justify-center rounded-full border border-[#EAE2D8] bg-[#FAF7F2] p-2.5 text-[#231F1E] transition-colors duration-150 hover:bg-[#F3ECE3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A]"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>

          {mobileOpen ? (
            <div
              id="mobile-sidebar-drawer"
              className="border-t border-[#EAE2D8] bg-white px-6 py-6"
            >
              <nav aria-label="Mobile Dashboard Navigation" className="flex flex-col gap-2">
                {PRIMARY_NAV.map((item) => {
                  const active = item.isActive(pathname);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMobileOpen(false)}
                      className={primaryNavClass(active)}
                    >
                      <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}

                <div className="mt-2 flex flex-col gap-2 border-t border-[#EAE2D8] pt-4">
                  {SECONDARY_LINKS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={secondaryNavClass}
                      >
                        <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>

                <div className="mt-2 flex flex-col gap-2 border-t border-[#EAE2D8] pt-4">
                  <div className="flex items-center gap-2 rounded-[12px] border border-[#EAE2D8] bg-[#FAF7F2] p-3">
                    <UserAvatar user={user} className="h-10 w-10" />
                    <div className="min-w-0">
                      <p className="truncate font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#231F1E]">
                        {user.name || "Customer"}
                      </p>
                      <p className="truncate font-body text-[12px] leading-4 tracking-[0.4px] text-[#6E6561]">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center justify-center gap-1 rounded-full border border-[#EAE2D8] bg-white px-4 py-2.5 font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#6E6561] transition-colors duration-150 hover:border-[#9D4E5A] hover:text-[#9D4E5A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Logout</span>
                  </button>
                </div>
              </nav>
            </div>
          ) : null}
        </header>

        {/* Main content */}
        <main className="flex min-w-0 flex-1 flex-col gap-8 px-6 py-8 md:px-10 md:py-10">
          {children}
        </main>
      </div>
    </DashboardContext.Provider>
  );
}
