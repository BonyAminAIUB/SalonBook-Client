"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CircleX,
  Clock,
  Info,
  Loader2,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  X,
} from "lucide-react";
import { fetchServiceById, ServicesApiError } from "@/lib/api/services";
import { ApiError, clearAuthToken, getAuthToken } from "@/lib/api/http";
import { fetchCurrentUser, type AuthUser } from "@/lib/api/auth";
import {
  createAppointment,
  fetchAvailability,
  type TimeSlotInfo,
} from "@/lib/api/appointments";
import type { Service } from "@/lib/data/services";
import ServiceDetailSkeleton from "@/components/services/ServiceDetailSkeleton";

/** Salon-wide bookable slots — same list the backend validates against. */
const TIME_SLOTS = [
  "09:00 AM",
  "10:30 AM",
  "12:00 PM",
  "02:00 PM",
  "03:30 PM",
  "05:00 PM",
  "06:30 PM",
] as const;

type ToastState = { type: "error" | "success"; message: string } | null;

type BlockingNotice = { title: string; message: string } | null;

function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** Current path (for the sign-in callback) — only called from client effects. */
function currentCallbackUrl(): string {
  return `${window.location.pathname}${window.location.search}`;
}

/** `useSyncExternalStore` no-op subscription (the "today" value has no source to subscribe to). */
const emptySubscribe = () => () => {};

/**
 * Today's date as `YYYY-MM-DD`.
 * Read through `useSyncExternalStore` so the server snapshot (`""`) hydrates
 * cleanly and the browser value only applies after hydration — no mismatch.
 */
function useTodayDate(): string {
  return useSyncExternalStore(
    emptySubscribe,
    () => toISODate(new Date()),
    () => ""
  );
}

export default function ServiceDetail({ serviceId }: { serviceId: string }) {
  const router = useRouter();

  // --- session ---
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authVersion, setAuthVersion] = useState(0);

  // --- service ---
  const [service, setService] = useState<Service | null>(null);
  const [serviceError, setServiceError] = useState<string | null>(null);
  const [serviceNotFound, setServiceNotFound] = useState(false);
  const [refreshToken, setRefreshToken] = useState(0);
  const [imageFailed, setImageFailed] = useState(false);

  // --- booking form ---
  const today = useTodayDate();
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<TimeSlotInfo[] | null>(null);
  const [slotsDate, setSlotsDate] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<{ slot: string; date: string } | null>(null);
  const [availabilityVersion, setAvailabilityVersion] = useState(0);

  // --- notifications ---
  const [toast, setToast] = useState<ToastState>(null);

  /* --------------------------- session bootstrap --------------------------- */

  useEffect(() => {
    if (!getAuthToken()) {
      router.replace(`/sign-in?callbackUrl=${encodeURIComponent(currentCallbackUrl())}`);
      return;
    }

    const controller = new AbortController();
    let active = true;

    (async () => {
      try {
        const currentUser = await fetchCurrentUser({ signal: controller.signal });
        if (!active) return;
        setUser(currentUser);
        setAuthError(null);
        setAuthChecked(true);
      } catch (error) {
        if (!active || controller.signal.aborted) return;

        if (error instanceof ApiError && error.status === 401) {
          clearAuthToken();
          router.replace(`/sign-in?callbackUrl=${encodeURIComponent(currentCallbackUrl())}`);
          return;
        }

        setAuthError(
          error instanceof ApiError
            ? error.message
            : "Something went wrong while checking your session."
        );
        setAuthChecked(true);
      }
    })();

    return () => {
      active = false;
      controller.abort();
    };
  }, [router, authVersion]);

  /* ---------------------------- service fetch ------------------------------ */

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    (async () => {
      try {
        setServiceError(null);
        setServiceNotFound(false);
        setImageFailed(false);
        const data = await fetchServiceById(serviceId, { signal: controller.signal });
        if (!active) return;
        setService(data);
      } catch (error) {
        if (!active || controller.signal.aborted) return;

        if (error instanceof ServicesApiError && error.status === 404) {
          setServiceNotFound(true);
          return;
        }

        const message =
          error instanceof ServicesApiError
            ? error.message
            : "Something went wrong while loading this service.";
        setServiceError(message);
        setToast({ type: "error", message });
      }
    })();

    return () => {
      active = false;
      controller.abort();
    };
  }, [serviceId, refreshToken]);

  /* --------------------------- slot availability --------------------------- */

  /** The date the form books: an empty input falls back to today. */
  const effectiveDate = date || today;

  const canBook = Boolean(
    authChecked &&
      !authError &&
      user &&
      user.role === "customer" &&
      !user.isBlocked &&
      service &&
      service.status === "active"
  );

  /**
   * Availability is keyed by the date it was fetched for, so switching dates
   * derives "loading" from state instead of calling setState inside an effect.
   */
  const availabilityPending =
    canBook &&
    Boolean(effectiveDate) &&
    Boolean(today) &&
    effectiveDate >= today &&
    slotsDate !== effectiveDate;
  const knownSlots = slotsDate === effectiveDate ? slots : null;

  useEffect(() => {
    if (!canBook || !effectiveDate || (today && effectiveDate < today)) return;

    const controller = new AbortController();
    let active = true;

    (async () => {
      try {
        const list = await fetchAvailability(effectiveDate, {
          signal: controller.signal,
        });
        if (!active) return;
        setSlots(list);
        setSlotsDate(effectiveDate);
        // Drop a selection whose slot was taken in the meantime.
        setSelectedSlot((current) => {
          if (!current) return current;
          const info = list.find((entry) => entry.slot === current);
          return info && info.available ? current : null;
        });
      } catch (error) {
        if (!active || controller.signal.aborted) return;
        // Availability is advisory — conflicts are still caught on submit.
        setSlots(null);
        setSlotsDate(effectiveDate);
        setToast({
          type: "error",
          message:
            error instanceof ApiError
              ? error.message
              : "We couldn't check availability for that date.",
        });
      }
    })();

    return () => {
      active = false;
      controller.abort();
    };
  }, [canBook, effectiveDate, today, availabilityVersion]);

  /* ------------------------------ toast timer ------------------------------ */

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 7000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  /* -------------------------------- derived -------------------------------- */

  const blockingNotice: BlockingNotice = !user
    ? null
    : user.role === "admin"
      ? {
          title: "Admin account",
          message: "Admins cannot submit customer appointment requests.",
        }
      : user.isBlocked
        ? {
            title: "Account blocked",
            message:
              "Your account is blocked. Contact the salon to reactivate it to book appointments.",
          }
        : service && service.status !== "active"
          ? {
              title: "Currently unavailable",
              message:
                "This service is unavailable for booking right now. Please browse our other active services.",
            }
          : null;

  const slotInfos: TimeSlotInfo[] =
    knownSlots ?? TIME_SLOTS.map((slot) => ({ slot, bookedCount: 0, available: true }));

  const retrySession = () => {
    setAuthError(null);
    setAuthChecked(false);
    setAuthVersion((version) => version + 1);
  };

  const retryService = () => setRefreshToken((token) => token + 1);

  /* -------------------------------- submit --------------------------------- */

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting || !service) return;

    if (!effectiveDate) {
      setToast({ type: "error", message: "Please choose an appointment date." });
      return;
    }
    if (today && effectiveDate < today) {
      setToast({
        type: "error",
        message: "Please choose a date that is not in the past.",
      });
      return;
    }
    if (!selectedSlot) {
      setToast({ type: "error", message: "Please pick an available time slot." });
      return;
    }

    setSubmitting(true);
    try {
      const appointment = await createAppointment({
        serviceId: service.id,
        appointmentDate: effectiveDate,
        timeSlot: selectedSlot,
        notes: notes.trim(),
      });

      setSuccess({ slot: appointment.timeSlot, date: appointment.appointmentDate });
      setToast({
        type: "success",
        message: `Appointment requested for ${appointment.timeSlot} on ${formatDate(appointment.appointmentDate)}.`,
      });
      // Refresh availability so the taken slot now shows as booked.
      setAvailabilityVersion((version) => version + 1);
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 401) {
          clearAuthToken();
          setToast({ type: "error", message: "Your session expired. Please sign in again." });
          router.replace(`/sign-in?callbackUrl=${encodeURIComponent(currentCallbackUrl())}`);
          return;
        }
        if (error.code === "SLOT_TAKEN") {
          setSelectedSlot(null);
          setAvailabilityVersion((version) => version + 1);
        }
        if (error.code === "ADMIN_FORBIDDEN" || error.code === "BLOCKED") {
          setAuthVersion((version) => version + 1); // re-check: the form must lock itself
        }
        if (error.code === "SERVICE_UNAVAILABLE") {
          setRefreshToken((token) => token + 1);
        }
        setToast({ type: "error", message: error.message });
        return;
      }

      setToast({
        type: "error",
        message: "Something went wrong while submitting your request. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  /* -------------------------------- states --------------------------------- */

  // Session still resolving (or redirecting to sign-in) — show the skeleton.
  if (!authChecked || !user) {
    if (authError) {
      return (
        <div className="bg-[#FAF7F2] py-14">
          <div
            role="alert"
            className="mx-auto max-w-xl rounded-xl border border-[#EAE2D8] bg-white px-6 py-12 text-center shadow-[0_1px_3px_rgba(34,29,26,0.05)]"
          >
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FFECED] text-[#BA1A1A]">
              <ShieldAlert className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-heading text-[22px] font-semibold text-[#231F1E]">
              We couldn&apos;t verify your session
            </h2>
            <p className="mx-auto mt-2 max-w-md font-body text-sm leading-6 text-[#6E6561]">
              {authError}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={retrySession}
                className="inline-flex items-center gap-2 rounded-full bg-[#9D4E5A] px-6 py-2.5 font-body text-sm font-semibold text-white transition-colors hover:bg-[#823B46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Try Again
              </button>
              <Link
                href="/services"
                className="inline-flex items-center gap-2 rounded-full border border-[#9D4E5A] bg-white px-6 py-2.5 font-body text-sm font-semibold text-[#9D4E5A] transition-colors hover:bg-[#9D4E5A] hover:text-white"
              >
                Back to Browse Services
              </Link>
            </div>
          </div>
        </div>
      );
    }
    return <ServiceDetailSkeleton />;
  }

  // Invalid / unknown service id — clean error state, never a crash.
  if (serviceNotFound) {
    return (
      <>
        <BreadcrumbBar serviceName={null} />
        <div className="bg-[#FAF7F2] py-14">
          <div
            role="status"
            className="mx-auto max-w-xl rounded-xl border border-[#EAE2D8] bg-white px-6 py-12 text-center shadow-[0_1px_3px_rgba(34,29,26,0.05)]"
          >
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FFECED] text-[#BA1A1A]">
              <CircleX className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-heading text-[22px] font-semibold text-[#231F1E]">
              We couldn&apos;t find this service
            </h2>
            <p className="mx-auto mt-2 max-w-md font-body text-sm leading-6 text-[#6E6561]">
              The service you&apos;re looking for doesn&apos;t exist or is no longer
              available. It may have been removed by the salon.
            </p>
            <Link
              href="/services"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#9D4E5A] px-6 py-2.5 font-body text-sm font-semibold text-white transition-colors hover:bg-[#823B46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Browse Services
            </Link>
          </div>
        </div>
      </>
    );
  }

  // Service still loading (or failed) — skeleton / retry card.
  if (!service) {
    return (
      <>
        <BreadcrumbBar serviceName={null} />
        {serviceError ? (
          <div className="bg-[#FAF7F2] py-14">
            <div
              role="alert"
              className="mx-auto max-w-xl rounded-xl border border-[#EAE2D8] bg-white px-6 py-12 text-center shadow-[0_1px_3px_rgba(34,29,26,0.05)]"
            >
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FFECED] text-[#BA1A1A]">
                <CircleX className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="mt-4 font-heading text-[22px] font-semibold text-[#231F1E]">
                We couldn&apos;t load this service
              </h2>
              <p className="mx-auto mt-2 max-w-md font-body text-sm leading-6 text-[#6E6561]">
                {serviceError}
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={retryService}
                  className="inline-flex items-center gap-2 rounded-full bg-[#9D4E5A] px-6 py-2.5 font-body text-sm font-semibold text-white transition-colors hover:bg-[#823B46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  Try Again
                </button>
                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 rounded-full border border-[#9D4E5A] bg-white px-6 py-2.5 font-body text-sm font-semibold text-[#9D4E5A] transition-colors hover:bg-[#9D4E5A] hover:text-white"
                >
                  Back to Browse Services
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <ServiceDetailSkeleton />
        )}
      </>
    );
  }

  /* ------------------------------ main layout ------------------------------ */

  const isActive = service.status === "active";

  return (
    <>
      <BreadcrumbBar serviceName={service.serviceName} />

      <section aria-labelledby="service-title" className="bg-[#FAF7F2] py-10 md:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* LEFT COLUMN: service showcase */}
            <div className="flex flex-col gap-6 lg:col-span-7">
              {/* Service image (16:10, object-cover) */}
              <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-[#EAE2D8] bg-[#F3ECE3] shadow-[0_1px_3px_rgba(34,29,26,0.05)]">
                {imageFailed || !service.image ? (
                  // Placeholder when the remote photo is missing or can't load (temporary Stitch URLs).
                  <div
                    role="img"
                    aria-label={service.serviceName}
                    className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#F3ECE3] text-[#C8A26A]"
                  >
                    <Sparkles className="h-9 w-9" aria-hidden="true" />
                    <span className="font-body text-sm font-semibold text-[#6E6561]">
                      {service.category}
                    </span>
                  </div>
                ) : (
                  <Image
                    src={service.image}
                    alt={service.serviceName}
                    fill
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover"
                    onError={() => setImageFailed(true)}
                  />
                )}
              </div>

              {/* White detail card */}
              <article className="flex flex-col gap-6 rounded-xl border border-[#EAE2D8] bg-white p-6 shadow-[0_1px_3px_rgba(34,29,26,0.05)] md:p-8">
                {/* Badge row */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-full border border-[#EAE2D8] bg-[#F3ECE3] px-3 py-1 font-body text-xs font-semibold text-[#231F1E]">
                    {service.category}
                  </span>
                  {isActive ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#206B41]/25 bg-[#206B41]/10 px-3 py-1 font-body text-xs font-semibold text-[#206B41]">
                      <span className="h-2 w-2 rounded-full bg-[#206B41]" aria-hidden="true" />
                      Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#785928]/25 bg-[#785928]/10 px-3 py-1 font-body text-xs font-semibold text-[#785928]">
                      <span className="h-2 w-2 rounded-full bg-[#785928]" aria-hidden="true" />
                      Unavailable
                    </span>
                  )}
                </div>

                {/* Service title */}
                <h1
                  id="service-title"
                  className="font-heading text-[28px] font-semibold leading-9 text-[#231F1E] text-balance sm:text-[36px] sm:leading-[44px]"
                >
                  {service.serviceName}
                </h1>

                {/* Price + duration strip */}
                <div className="grid grid-cols-2 divide-x divide-[#EAE2D8] rounded-xl border border-[#EAE2D8] bg-[#FAF7F2]">
                  <div className="flex flex-col gap-1 p-4">
                    <span className="font-body text-xs font-semibold uppercase tracking-wider text-[#6E6561]">
                      Price
                    </span>
                    <span className="font-heading text-[22px] font-semibold tabular-nums text-[#9D4E5A]">
                      ${service.price}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1 p-4">
                    <span className="font-body text-xs font-semibold uppercase tracking-wider text-[#6E6561]">
                      Estimated Duration
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-body text-lg font-semibold tabular-nums text-[#231F1E]">
                      <Clock className="h-5 w-5 text-[#C8A26A]" aria-hidden="true" />
                      {service.duration} min
                    </span>
                  </div>
                </div>

                {/* Full description */}
                <div className="flex flex-col gap-2">
                  <h2 className="font-heading text-[22px] font-semibold text-[#231F1E]">
                    About This Service
                  </h2>
                  <p className="font-body text-base leading-7 text-[#6E6561]">
                    {service.description}
                  </p>
                </div>
              </article>
            </div>

            {/* RIGHT COLUMN: sticky booking card */}
            <aside
              id="booking-card"
              aria-labelledby="booking-heading"
              className="lg:col-span-5 lg:sticky lg:top-24"
            >
              <div className="flex flex-col gap-6 rounded-xl border border-[#EAE2D8] bg-white p-6 shadow-[0_1px_3px_rgba(34,29,26,0.05)] md:p-8">
                <div className="flex flex-col gap-1">
                  <h2
                    id="booking-heading"
                    className="font-heading text-[28px] font-semibold leading-9 text-[#231F1E]"
                  >
                    Request an Appointment
                  </h2>
                  <p className="font-body text-sm leading-6 text-[#6E6561]">
                    Choose your preferred date and time slot below.
                  </p>
                </div>

                {/* Role / status notices that lock the form */}
                {blockingNotice ? (
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-xl border border-[#EAE2D8] bg-[#F3ECE3] p-4"
                  >
                    <ShieldAlert
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#9D4E5A]"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-body text-sm font-semibold text-[#231F1E]">
                        {blockingNotice.title}
                      </p>
                      <p className="mt-1 font-body text-sm leading-5 text-[#6E6561]">
                        {blockingNotice.message}
                      </p>
                    </div>
                  </div>
                ) : null}

                <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
                  <fieldset
                    disabled={Boolean(blockingNotice)}
                    className="flex flex-col gap-6 disabled:opacity-60"
                  >
                    {/* 1. Appointment Date */}
                    <div className="flex flex-col gap-2">
                      <label
                        htmlFor="appointment-date"
                        className="font-body text-sm font-semibold text-[#231F1E]"
                      >
                        Appointment Date
                      </label>
                      <div className="relative">
                        <CalendarDays
                          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C8A26A]"
                          aria-hidden="true"
                        />
                        <input
                          id="appointment-date"
                          name="appointmentDate"
                          type="date"
                          value={effectiveDate}
                          min={today || undefined}
                          onChange={(event) => {
                            setDate(event.target.value);
                            setSuccess(null);
                          }}
                          className="w-full rounded-xl border border-[#EAE2D8] bg-[#FAF7F2] py-2.5 pl-10 pr-4 font-body text-sm text-[#231F1E] focus:border-[#9D4E5A] focus:outline-none focus:ring-1 focus:ring-[#9D4E5A]"
                        />
                      </div>
                    </div>

                    {/* 2. Available Time Slot */}
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          id="time-slot-label"
                          className="font-body text-sm font-semibold text-[#231F1E]"
                        >
                          Available Time Slot
                        </span>
                        {availabilityPending ? (
                          <span className="inline-flex items-center gap-1.5 font-body text-xs text-[#6E6561]">
                            <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                            Checking…
                          </span>
                        ) : null}
                      </div>
                      <div
                        role="radiogroup"
                        aria-labelledby="time-slot-label"
                        className="grid grid-cols-2 gap-2 sm:grid-cols-3"
                      >
                        {slotInfos.map((info) => {
                          const selected = selectedSlot === info.slot;
                          const known = knownSlots !== null;
                          const available = known ? info.available : true;

                          return (
                            <button
                              key={info.slot}
                              type="button"
                              role="radio"
                              aria-checked={selected}
                              aria-disabled={!available || availabilityPending}
                              disabled={!available || availabilityPending}
                              onClick={() => {
                                setSelectedSlot(info.slot);
                                setSuccess(null);
                              }}
                              className={`rounded-xl border px-3 py-2.5 font-body text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] ${
                                !available
                                  ? "cursor-not-allowed border-[#EAE2D8] bg-[#F3ECE3] text-[#6E6561] opacity-60"
                                  : selected
                                    ? "border-[#9D4E5A] bg-[#9D4E5A] text-white"
                                    : known
                                      ? "border-[#EAE2D8] bg-[#FAF7F2] text-[#231F1E] hover:border-[#9D4E5A] hover:text-[#9D4E5A]"
                                      : "border-[#EAE2D8] bg-[#FAF7F2] text-[#6E6561]"
                              }`}
                            >
                              {available ? (
                                <span className="tabular-nums">{info.slot}</span>
                              ) : (
                                <span className="flex flex-col items-center leading-tight">
                                  <span className="tabular-nums line-through">
                                    {info.slot}
                                  </span>
                                  <span className="text-[11px] font-normal">Booked</span>
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* 3. Additional Message (Optional) */}
                    <div className="flex flex-col gap-2">
                      <label
                        htmlFor="booking-notes"
                        className="font-body text-sm font-semibold text-[#231F1E]"
                      >
                        Additional Message{" "}
                        <span className="font-normal text-[#6E6561]">(Optional)</span>
                      </label>
                      <textarea
                        id="booking-notes"
                        name="notes"
                        rows={3}
                        value={notes}
                        maxLength={1000}
                        onChange={(event) => setNotes(event.target.value)}
                        placeholder="Any styling preferences or special notes..."
                        className="w-full resize-none rounded-xl border border-[#EAE2D8] bg-[#FAF7F2] px-3.5 py-2.5 font-body text-sm text-[#231F1E] placeholder:text-[#6E6561] focus:border-[#9D4E5A] focus:outline-none focus:ring-1 focus:ring-[#9D4E5A]"
                      />
                    </div>

                    {/* Compact price summary */}
                    <div className="flex flex-col gap-3 rounded-xl border border-[#EAE2D8] bg-[#FAF7F2] p-4">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-body text-sm text-[#6E6561]">Service</span>
                        <span className="text-right font-body text-sm font-semibold text-[#231F1E]">
                          {service.serviceName}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-body text-sm text-[#6E6561]">Duration</span>
                        <span className="font-body text-sm font-semibold tabular-nums text-[#231F1E]">
                          {service.duration} min
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3 border-t border-[#EAE2D8] pt-3">
                        <span className="font-body text-base font-semibold text-[#231F1E]">
                          Total Price
                        </span>
                        <span className="font-body text-xl font-semibold tabular-nums text-[#9D4E5A]">
                          ${service.price}
                        </span>
                      </div>
                    </div>
                  </fieldset>

                  {/* Primary CTA */}
                  <button
                    type="submit"
                    disabled={submitting || Boolean(blockingNotice)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#9D4E5A] px-6 py-3.5 font-body text-sm font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-[#823B46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <CalendarDays className="h-4 w-4" aria-hidden="true" />
                    )}
                    {submitting ? "Requesting…" : "Request Appointment"}
                  </button>
                </form>

                {/* Confirmation feedback (Stitch design) */}
                {success ? (
                  <div
                    role="status"
                    className="flex items-start gap-3 rounded-xl border border-[#206B41]/30 bg-[#206B41]/10 p-4"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#206B41]"
                      aria-hidden="true"
                    />
                    <div className="flex-1">
                      <p className="font-body text-sm leading-5 text-[#206B41]">
                        Request sent for <strong>{success.slot}</strong> on{" "}
                        <strong>{formatDate(success.date)}</strong>. Track approval and
                        Stripe payment in your Dashboard.
                      </p>
                      <Link
                        href="/dashboard/appointments"
                        className="mt-2 inline-flex items-center gap-1.5 font-body text-sm font-semibold text-[#206B41] underline-offset-2 hover:underline"
                      >
                        View My Appointments
                        <ArrowLeft className="h-3.5 w-3.5 rotate-180" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                ) : null}

                {/* Helper note */}
                <div className="flex items-start gap-2">
                  <Info
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#6E6561]"
                    aria-hidden="true"
                  />
                  <p className="font-body text-xs leading-5 text-[#6E6561]">
                    Appointments start as Pending (Unpaid). Once confirmed by our admin,
                    you can pay securely via Stripe from your Dashboard.
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Toast notification (replaces alert()) */}
      {toast ? (
        <div
          role="status"
          className="fixed inset-x-4 bottom-4 z-50 flex items-start gap-3 rounded-xl border border-[#EAE2D8] bg-white p-4 shadow-[0_10px_30px_rgba(34,29,26,0.15)] sm:inset-x-auto sm:bottom-6 sm:right-6 sm:max-w-md"
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#206B41]" aria-hidden="true" />
          ) : (
            <CircleX className="mt-0.5 h-5 w-5 shrink-0 text-[#BA1A1A]" aria-hidden="true" />
          )}
          <p className="flex-1 font-body text-sm leading-5 text-[#231F1E]">{toast.message}</p>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="rounded-full p-1 text-[#6E6561] transition-colors hover:text-[#231F1E]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </>
  );
}

/** Shared breadcrumb bar: Home / Browse Services / [Service Name] + back link. */
function BreadcrumbBar({ serviceName }: { serviceName: string | null }) {
  return (
    <div className="border-b border-[#EAE2D8]/60 bg-[#FAF7F2]">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 font-body text-sm text-[#6E6561]"
        >
          <Link
            href="/"
            className="transition-colors duration-150 hover:text-[#9D4E5A]"
          >
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href="/services"
            className="transition-colors duration-150 hover:text-[#9D4E5A]"
          >
            Browse Services
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#231F1E]">{serviceName ?? "Service Details"}</span>
        </nav>

        <Link
          href="/services"
          className="inline-flex shrink-0 items-center gap-1.5 font-body text-sm font-medium text-[#9D4E5A] transition-colors duration-150 hover:text-[#823B46]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Services
        </Link>
      </div>
    </div>
  );
}
