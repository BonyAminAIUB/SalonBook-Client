<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

---

# SalonBook Client — Agent Guide

Frontend for **SalonBook**, a salon appointment booking platform. The API lives in the sibling repo `../salonbook-server` (Express + raw `mongodb` driver, port `8000`).

## Stack

- Next.js `16.5.2` (App Router, Turbopack, React `19.3`) + TypeScript (strict) + Tailwind CSS v4
- `lucide-react` icons, shadcn-style primitives (`components/ui/`)
- No state library: client components fetch from the Express API via `lib/api/*`

## Commands

```bash
npm run dev      # next dev on :3000
npm run build    # must stay green (typecheck + prerender)
npm run lint     # must stay clean — zero errors/warnings

# Backend (../salonbook-server)
npm run dev            # node --watch index.js on :8000
npm run seed:services  # idempotent: seeds 9 services
```

## Guardrails (read first)

- **Never modify or overwrite `.env*` files** in either repo. Read env var *names* only; new config that needs a secret is reported to the user instead.
- **Never use `alert()`/`confirm()`** — show inline errors or the page's toast system.
- **Reuse the shared `Navbar`/`Footer`, never duplicate their markup.** `app/layout.tsx` only provides `<html>`/`<body>`/fonts; each page renders its own chrome in this shape:
  `<Navbar /><main className="flex-1">…</main><Footer />`.
- Do not add Next.js API route handlers that proxy the Express API — call the backend directly through `lib/api/*`.
- Keep the managed Next.js blocks at the top of this file intact; commit `AGENTS.md` with related work (the CLI recreates removed blocks).

## Environment

Client uses `NEXT_PUBLIC_SERVER_URL` (defaults to `http://localhost:8000` in `lib/api/http.ts`). Other names present: `NEXT_PUBLIC_APP_URL`, `BETTER_AUTH_*`, `GOOGLE_CLIENT_*`, `MONGODB_URI` (Mongo is used by the Express backend, not this app).

Backend currently has **no `JWT_SECRET`** in its `.env`; `src/utils/token.js` falls back to a dev secret. Tokens issued with the fallback are dev-only — production must set a real `JWT_SECRET`.

## Directory Map

```
app/
  page.tsx                  Home (hero, categories, featured services, how it works)
  services/page.tsx         Browse Services (search/category/sort/URL-synced)
  services/[id]/page.tsx    Service details + booking (auth-gated; Suspense + `instant = false`)
  sign-in/page.tsx          Sign-in (Stitch split layout, sanitized ?callbackUrl=, Google button)
  sign-up/page.tsx          Sign-up (Stitch split layout, avatar upload/URL, Google button)
  auth/google/callback/     Google OAuth token-hash landing + role redirect
  dashboard/layout.tsx      Customer Dashboard shell (client auth guard + Stitch sidebar)
  dashboard/page.tsx        Overview (4 stat cards + recent appointments preview)
  dashboard/appointments/   My Appointments (status filters, details, cancel, Pay Now)
  dashboard/profile/        My Profile (name, phone, image upload/URL; email/role read-only)
  globals.css               Tailwind v4 theme + Stitch palette tokens
components/
  layout/                   Navbar (auth-aware), Footer (shared chrome)
  home/                     Home sections
  services/                 ServiceCard, ServicesBrowser, ServicesSkeleton,
                            ServiceDetail, ServiceDetailSkeleton
  auth/                     AuthShell, AuthToast, GoogleButton, SignInForm, SignUpForm
  dashboard/                DashboardShell, OverviewView, AppointmentsView, ProfileView,
                            AppointmentsTable, AppointmentModals, DashboardStates/Skeleton
  ui/                       shadcn-style primitives
lib/
  api/http.ts               API_BASE_URL, ApiError, localStorage token, apiRequest (timeout + Bearer)
  api/services.ts           fetchServices, fetchServiceById
  api/auth.ts               fetchCurrentUser, signIn, signUp, signOut, uploadAvatar,
                            updateProfile, Google URL + post-auth redirect helpers
  api/appointments.ts       fetchAvailability, createAppointment, fetchMyAppointments,
                            cancelAppointment, createCheckoutSessionUrl
  auth-store.ts             useSyncExternalStore auth store (Navbar / dashboard sync)
  dashboard/format.ts       Date/price/status formatters + initials/first-name helpers
  data/services.ts          Shared service types + static placeholder data still used by the home page (FeaturedServices, ServiceCategories)
```

## Backend API Contract (`http://localhost:8000`)

All responses are JSON with a `success` flag; errors look like `{ success: false, code, message | errors }`.

| Method & path | Auth | Notes |
|---|---|---|
| `GET /api/services` | none | query: `search`, `category`, `sort`, `limit`, `page`; active services only |
| `GET /api/services/:id` | none | `404` for unknown/malformed Mongo id |
| `POST /api/auth/register` | none | `{ name, email, password, image? }` → `{ user, token }`; password needs 6+ chars + upper + lower; customer only |
| `POST /api/auth/login` | none | `{ email, password }` → `{ user, token }` (also sets `salonbook_token` httpOnly cookie) |
| `GET /api/auth/me` | Bearer/cookie | `{ success, user }`; user includes `phone` and `image` |
| `PATCH /api/auth/profile` | Bearer/cookie | `{ name, phone?, image? }` → `{ user }`; only name/phone/image writable (never role/isBlocked) |
| `POST /api/auth/logout` | Bearer/cookie | clears cookie |
| `POST /api/auth/upload-avatar` | none | `{ image: dataUrl }` (≤5 MB) → `{ url }` via ImgBB (`IMGBB_API_KEY`); `503 UPLOAD_NOT_CONFIGURED` when unset |
| `GET /api/auth/google` → `/callback` | none | Google OAuth2; redirects to `/auth/google/callback#token=…&callbackUrl=…` on success or `?oauthError=` on failure |
| `GET /api/appointments/availability?date=YYYY-MM-DD` | none | `{ date, slots: [{ slot, bookedCount, available }], bookedSlots }`; 7 fixed slots |
| `POST /api/appointments` | customer | `{ serviceId, appointmentDate, timeSlot, notes? }` → `201 { appointment }` |
| `GET /api/appointments/mine` | Bearer/cookie | `{ success, count, appointments }` newest request first; includes `serviceCategory`/`serviceImage` |
| `PATCH /api/appointments/:id/cancel` | customer | own PENDING only → `{ appointment }`; `409 NOT_CANCELLABLE` otherwise; frees slot |
| `POST /api/appointments/:id/checkout` | customer | own CONFIRMED + UNPAID only → `{ sessionId, url }` Stripe Checkout; `503 STRIPE_NOT_CONFIGURED`, `409 PAYMENT_NOT_AVAILABLE`/`ALREADY_PAID` |

Server-side appointment rules: created as `status: "pending"`, `paymentStatus: "unpaid"`, price/duration snapshotted from the service. Error codes to handle: `VALIDATION` (400), `UNAUTHENTICATED` (401), `ADMIN_FORBIDDEN` / `BLOCKED` (403), `SLOT_TAKEN` / `SERVICE_UNAVAILABLE` / `NOT_CANCELLABLE` / `PAYMENT_NOT_AVAILABLE` / `ALREADY_PAID` (409), `UPLOAD_NOT_CONFIGURED` / `STRIPE_NOT_CONFIGURED` (503). Cancelled appointments free their slot; duplicate date+slot is race-safe via a unique index.

## Auth & Route Protection

- JWT is kept in `localStorage` under `salonbook_auth_token` and sent as `Authorization: Bearer <token>`. The httpOnly cookie is a fallback for same-origin/credentialed calls.
- There is no server-side session in Next (client-side guard only): protected pages check `getAuthToken()`, validate with `fetchCurrentUser()`, and on failure `router.replace('/sign-in?callbackUrl=<path+search>')`. `callbackUrl` is restricted to same-site relative paths in `SignInForm`.
- Post-auth redirects: admin → `/admin/dashboard`; customer → sanitized `callbackUrl` or `/dashboard`.
- Customer Dashboard routes (`/dashboard`, `/dashboard/appointments`, `/dashboard/profile`) share `DashboardShell`: unauthenticated → `/sign-in?callbackUrl=…`, admin → `/admin/dashboard`, `isBlocked` → blocked screen (children never render). Data pages call `GET /api/appointments/mine`; Cancel is shown for PENDING only (with confirmation dialog) and Pay Now for CONFIRMED + UNPAID only.
- Role behavior: `user.role === 'admin'` → details visible, booking disabled with notice *"Admins cannot submit customer appointment requests."*; `user.isBlocked === true` → blocked notice, booking disabled; inactive service → unavailable notice/badge, booking disabled.
- Demo dev accounts (password `secret123`, seeded manually in the dev DB): `customer@salonbook.dev`, `admin@salonbook.dev`, `blocked@salonbook.dev`.

## Design System (Google Stitch mockups)

- Palette: background `#FAF7F2`, surface `#FFFFFF`, border `#EAE2D8`, primary/rose `#9D4E5A`, gold accent `#C8A26A`, ink `#231F1E`, muted `#6E6561`. Tokens live in `app/globals.css` (`--color-cream`, `--color-sand`, `--color-ink`, shadcn vars).
- Fonts: `Playfair Display` (`--font-serif`) for headings, `Plus Jakarta Sans` (`--font-jakarta` body/label), `Inter` for UI; wired in `app/layout.tsx`.
- Layout: detail page is a 2-column desktop grid (showcase left, sticky booking card right) that stacks on tablet/mobile. Verify no horizontal overflow at 390px.
- Service images use `next/image` with `remotePatterns` in `next.config.ts` (Stitch `lh3.googleusercontent.com` today, `i.ibb.com`/`i.imgur.com` expected after the ImgBB swap). Stitch URLs are login-gated → components must keep an `onError` placeholder fallback.

## Next.js 16 Conventions / Gotchas

- `cacheComponents: true` + `partialPrefetching: true` are enabled. Async `params` and `useSearchParams()` must be awaited/read inside a `<Suspense>` boundary (e.g. `ServiceDetailLoader`, `SignInForm` wrapper) or the build fails with *"uncached or runtime data during prerendering"*.
- Auth-gated dynamic routes that render shared client components reading `usePathname()` (Navbar) outside Suspense need `export const instant = false` on the page (see `app/services/[id]/page.tsx`) — otherwise prerender fails with `CLIENT_HOOK_DYNAMIC`.
- Client components must not call `setState` synchronously in effects (`react-hooks/set-state-in-effect` is an error). Derive loading state from state keys (see `availabilityPending` / `slotsDate` in `ServiceDetail.tsx`) and use `useSyncExternalStore` for browser-only values like "today's date" to keep hydration clean.
- Every page/state needs a loading skeleton, empty/error state with a recovery link, and graceful invalid-id handling (never crash or show the default 404 for a bad service id).
- Standard classes: `ApiError` carries `status`/`code`/`errors`; UI toasts are rendered in-page (no external toast lib).

## Known Gaps / Follow-ups

- `/admin/dashboard` doesn't exist yet (admin redirects and Navbar links point there).
- Server `.env` needs `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` (optional `GOOGLE_REDIRECT_URI`) and `IMGBB_API_KEY` for Google OAuth and avatar uploads; otherwise the UI shows clear toasts and Image URL still works.
- Stitch placeholder image URLs still need replacing with ImgBB URLs in `../salonbook-server/src/seed/services.seed.js`.
- Stripe Checkout session creation is wired (Pay Now → hosted checkout → returns with `?checkout=success|cancelled`), but there is no Stripe webhook/verification endpoint yet, so `paymentStatus` won't flip to `paid` automatically until one is added (`STRIPE_WEBHOOK_SECRET` is reserved).
- "What's Included" from the Stitch detail mockup is omitted (no backend field for it).
