"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, CircleX, RefreshCw, Search, SearchX, X } from "lucide-react";
import ServiceCard from "@/components/services/ServiceCard";
import ServicesSkeleton from "@/components/services/ServicesSkeleton";
import { fetchServices, ServicesApiError } from "@/lib/api/services";
import type { Service } from "@/lib/data/services";

/** The seven categories offered by the salon (order matches the Stitch design). */
const CATEGORIES = [
  "Haircut & Styling",
  "Hair Coloring",
  "Hair Treatment",
  "Facial & Skincare",
  "Makeup",
  "Manicure & Pedicure",
  "Spa & Massage",
] as const;

const SORT_OPTIONS = [
  { value: "default", label: "Sort by: Default" },
  { value: "price-asc", label: "Sort by: Price (Low to High)" },
  { value: "price-desc", label: "Sort by: Price (High to Low)" },
] as const;

type SortValue = (typeof SORT_OPTIONS)[number]["value"];

/** "Haircut & Styling" -> "haircut-styling" (same slugs the home page links use). */
function slugifyCategory(category: string): string {
  return category
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Accepts a slug or a display name; anything unknown falls back to "All Services". */
function normalizeCategory(param: string | null | undefined): string | null {
  if (!param) return null;
  const value = param.trim().toLowerCase();
  if (!value || value === "all") return null;
  return CATEGORIES.find(
    (category) => category.toLowerCase() === value || slugifyCategory(category) === value
  ) ?? null;
}

function normalizeSort(param: string | null | undefined): SortValue {
  const value = (param ?? "").trim().toLowerCase();
  return SORT_OPTIONS.some((option) => option.value === value)
    ? (value as SortValue)
    : "default";
}

type Filters = { category: string | null; search: string; sort: SortValue };

/** Build the query string kept in sync with the URL (defaults are omitted). */
function buildQuery({ category, search, sort }: Filters): string {
  const params = new URLSearchParams();
  if (category) params.set("category", slugifyCategory(category));
  if (search.trim()) params.set("search", search.trim());
  if (sort !== "default") params.set("sort", sort);
  return params.toString();
}

function CategoryPill({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 font-body text-sm font-semibold transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] ${
        active
          ? "bg-[#9D4E5A] text-white"
          : "border border-[#EAE2D8] bg-[#FAF7F2] text-[#6E6561] hover:border-[#9D4E5A] hover:text-[#9D4E5A]"
      }`}
    >
      {label}
    </button>
  );
}

export default function ServicesBrowser() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [category, setCategory] = useState<string | null>(() =>
    normalizeCategory(searchParams.get("category"))
  );
  const [searchInput, setSearchInput] = useState(
    () => searchParams.get("search") ?? ""
  );
  const [search, setSearch] = useState(() => searchParams.get("search") ?? "");
  const [sort, setSort] = useState<SortValue>(() => normalizeSort(searchParams.get("sort")));

  const [services, setServices] = useState<Service[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState(0);

  const stateQuery = useMemo(
    () => buildQuery({ category, search, sort }),
    [category, search, sort]
  );
  const writtenQueryRef = useRef<string | null>(null);

  // Debounce the search box so the API is not called on every keystroke.
  useEffect(() => {
    if (searchInput === search) return;
    const timer = window.setTimeout(() => setSearch(searchInput), 300);
    return () => window.clearTimeout(timer);
  }, [searchInput, search]);

  /**
   * Two-way URL sync:
   *  - state -> URL when the user changes a filter (so links are shareable),
   *  - URL -> state when the URL changes underneath us (back/forward, or a
   *    category link coming from the home page).
   */
  useEffect(() => {
    const current = searchParams.toString();

    if (current === stateQuery) {
      writtenQueryRef.current = current;
      return;
    }

    if (writtenQueryRef.current === stateQuery) {
      writtenQueryRef.current = current;
      setCategory(normalizeCategory(searchParams.get("category")));
      setSearchInput(searchParams.get("search") ?? "");
      setSearch(searchParams.get("search") ?? "");
      setSort(normalizeSort(searchParams.get("sort")));
      return;
    }

    writtenQueryRef.current = stateQuery;
    router.replace(`/services${stateQuery ? `?${stateQuery}` : ""}`, { scroll: false });
  }, [stateQuery, searchParams, router]);

  // Fetch the active services from the Express API.
  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    (async () => {
      try {
        setError(null);
        const list = await fetchServices(
          { status: "active", search, category, sort },
          { signal: controller.signal }
        );
        if (!active) return;
        setServices(list);
      } catch (requestError) {
        if (!active || controller.signal.aborted) return;
        const message =
          requestError instanceof ServicesApiError
            ? requestError.message
            : "Something went wrong while loading the services.";
        setError(message);
        setToast(message);
      }
    })();

    return () => {
      active = false;
      controller.abort();
    };
  }, [search, category, sort, refreshToken]);

  // Auto-dismiss the toast notification.
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 7000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const clearFilters = () => {
    setCategory(null);
    setSearchInput("");
    setSearch("");
    setSort("default");
  };

  const retry = () => setRefreshToken((token) => token + 1);

  const resultsLabel =
    services === null
      ? error
        ? "Services are unavailable right now."
        : "Loading services…"
      : `Showing ${services.length} active ${services.length === 1 ? "service" : "services"}`;

  return (
    <>
      {/* Search, sort & category toolbar */}
      <div className="flex flex-col gap-4 rounded-xl border border-[#EAE2D8] bg-white p-4 shadow-[0_1px_3px_rgba(34,29,26,0.05)] sm:p-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6561]"
              aria-hidden="true"
            />
            <label htmlFor="service-search" className="sr-only">
              Search services by name
            </label>
            <input
              id="service-search"
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search services by name..."
              className="w-full rounded-full border border-[#EAE2D8] bg-[#FAF7F2] py-2.5 pl-11 pr-10 font-body text-sm text-[#231F1E] placeholder:text-[#6E6561] focus:border-[#9D4E5A] focus:outline-none focus:ring-1 focus:ring-[#9D4E5A]"
            />
            {searchInput ? (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  setSearch("");
                }}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#6E6561] transition-colors hover:text-[#9D4E5A]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <div className="relative w-full md:w-auto">
            <label htmlFor="service-sort" className="sr-only">
              Sort services
            </label>
            <select
              id="service-sort"
              value={sort}
              onChange={(event) => setSort(normalizeSort(event.target.value))}
              className="w-full appearance-none rounded-full border border-[#EAE2D8] bg-[#FAF7F2] px-5 py-2.5 pr-11 font-body text-sm font-medium text-[#231F1E] focus:border-[#9D4E5A] focus:outline-none focus:ring-1 focus:ring-[#9D4E5A] md:w-auto"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6561]"
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Category pills — horizontally scrollable on small screens */}
        <div
          role="group"
          aria-label="Filter services by category"
          className="-mx-1 flex flex-nowrap gap-2 overflow-x-auto px-1 pb-1 lg:flex-wrap lg:overflow-x-visible"
        >
          <CategoryPill label="All Services" active={!category} onClick={() => setCategory(null)} />
          {CATEGORIES.map((value) => (
            <CategoryPill
              key={value}
              label={value}
              active={category === value}
              onClick={() => setCategory(value)}
            />
          ))}
        </div>
      </div>

      {/* Results metadata */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p
          className="font-body text-sm tabular-nums text-[#6E6561]"
          aria-live="polite"
        >
          {resultsLabel}
        </p>
        <button
          type="button"
          onClick={clearFilters}
          className="font-body text-sm font-semibold text-[#9D4E5A] transition-colors duration-150 hover:text-[#823B46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A]"
        >
          Clear Filters
        </button>
      </div>

      {/* Inline error banner when a refresh fails but results are already on screen */}
      {error && services !== null ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EAE2D8] bg-[#FFECED] px-4 py-3"
        >
          <p className="font-body text-sm text-[#591926]">{error}</p>
          <button
            type="button"
            onClick={retry}
            className="inline-flex items-center gap-2 rounded-full border border-[#9D4E5A] bg-white px-4 py-2 font-body text-sm font-semibold text-[#9D4E5A] transition-colors hover:bg-[#9D4E5A] hover:text-white"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Try Again
          </button>
        </div>
      ) : null}

      {/* Loading skeleton (initial fetch) */}
      {services === null && !error ? <ServicesSkeleton count={6} /> : null}

      {/* Error state (no data yet) */}
      {services === null && error ? (
        <div
          role="alert"
          className="rounded-xl border border-[#EAE2D8] bg-white px-6 py-14 text-center shadow-[0_1px_3px_rgba(34,29,26,0.05)]"
        >
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FFECED] text-[#BA1A1A]">
            <CircleX className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-body text-lg font-semibold text-[#231F1E]">
            We couldn&apos;t load the services
          </h2>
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

      {/* Empty state */}
      {services !== null && services.length === 0 ? (
        <div className="rounded-xl border border-[#EAE2D8] bg-white px-6 py-14 text-center shadow-[0_1px_3px_rgba(34,29,26,0.05)]">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F3ECE3] text-[#9D4E5A]">
            <SearchX className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-body text-lg font-semibold text-[#231F1E]">
            No services match your filters
          </h2>
          <p className="mx-auto mt-2 max-w-md font-body text-sm leading-6 text-[#6E6561]">
            Try a different search term, pick another category, or clear the filters
            to see every active service.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#9D4E5A] px-6 py-2.5 font-body text-sm font-semibold text-white transition-colors hover:bg-[#823B46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2"
          >
            Clear Filters
          </button>
        </div>
      ) : null}

      {/* Results grid: 1 column mobile, 2 tablet, 3 desktop */}
      {services !== null && services.length > 0 ? (
        <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      ) : null}

      {/* Toast notification (replaces alert()) */}
      {toast ? (
        <div
          role="status"
          className="fixed inset-x-4 bottom-4 z-50 flex items-start gap-3 rounded-xl border border-[#EAE2D8] bg-white p-4 shadow-[0_10px_30px_rgba(34,29,26,0.15)] sm:inset-x-auto sm:bottom-6 sm:right-6 sm:max-w-md"
        >
          <CircleX className="mt-0.5 h-5 w-5 shrink-0 text-[#BA1A1A]" aria-hidden="true" />
          <p className="flex-1 font-body text-sm leading-5 text-[#231F1E]">{toast}</p>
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
