# SalonBook Client

Frontend for **SalonBook**, a salon appointment booking platform. Customers browse active salon services, check live slot availability, book appointments, track and cancel requests, and pay online through Stripe Checkout. Administrators manage services, appointments, customers, and view the read-only Stripe transaction log.

- **Client repository:** https://github.com/BonyAminAIUB/SalonBook-Client
- **Server repository:** https://github.com/BonyAminAIUB/SalonBook-Server
- **Live App URL:** _Not deployed yet — add your live URL here after deployment (e.g. Vercel)._

---

## Features

- **Home page**
  - Hero banner with call-to-action.
  - Featured Services loaded live from the Express API (up to 6 active services from MongoDB) with skeleton, error/retry, and empty states.
  - Service categories and a "How It Works" section.
- **Browse Services (`/services`)**
  - Active services only, searchable by name, filterable by category, sortable by price/name, with URL-synced filters.
  - Loading skeletons, empty state, error + retry states, and invalid/unknown service handling.
- **Service details & booking (`/services/[id]`)**
  - Authentication-gated booking (unauthenticated visitors are redirected to sign in with a safe `callbackUrl`).
  - Live slot availability for the selected date.
  - Blocks admins, blocked users, and inactive services from booking with clear notices.
  - Prevents duplicate active bookings for the same date + time slot and shows friendly errors for taken slots.
  - Graceful invalid-service page state (never crashes or shows the generic 404 for a bad id).
- **Authentication**
  - Email/password sign-up with name, email, password rules (6+ chars, uppercase, lowercase), and optional image upload or image URL.
  - Sign-in, sign-out, and Google OAuth sign-in/sign-up callback handling.
  - Role-based post-auth redirects (admin → `/admin/dashboard`, customer → sanitized `callbackUrl` or `/dashboard`).
  - Server-issued JWT stored in `localStorage` and sent as `Authorization: Bearer …`; HttpOnly cookie fallback.
  - Navbar shows public links when signed out; signed-in users get an accessible profile dropdown with their name, role-aware Dashboard link, and Logout. Auth state updates immediately and syncs across browser tabs.
- **Customer dashboard** (`/dashboard`, `/dashboard/appointments`, `/dashboard/profile`)
  - Client-side auth guard; admins are redirected to `/admin/dashboard`; blocked users see a blocked screen.
  - Overview with 4 stat cards and recent appointments.
  - My Appointments: own bookings with status filters, details, cancel (pending only, with confirmation dialog), and Pay Now (confirmed + unpaid only).
  - Profile: update name, phone, and avatar (upload via ImgBB or image URL); email and role are read-only, and `role`/`isBlocked` are never editable.
- **Admin dashboard** (`/admin/dashboard`, `/admin/services`, `/admin/services/add`, `/admin/services/[id]/edit`, `/admin/appointments`, `/admin/users`, `/admin/transactions`, `/admin/profile`)
  - Admin-only guard; customers are redirected to `/dashboard`.
  - Overview with 6 live KPI cards and recent appointments.
  - Manage Services: full CRUD, activate/deactivate toggle, delete with confirmation, upload-only service image via the server ImgBB endpoint, positive price/duration validation.
  - Manage Appointments: confirm pending appointments only, cancel pending/confirmed (with confirmation), and inspect all customer/service/payment fields.
  - Manage Users: customer list with details modal and block/unblock.
  - Transactions: read-only Stripe payment log — there is no client-side mark-as-paid action.
  - Profile: reuses the customer profile editor rules.
- **Payments**
  - Stripe Checkout redirects to `/payment/success` and `/payment/cancel`.
  - Success and cancel landings are read-only; only the verified backend webhook marks an appointment `paid`.
  - Cancel page offers Retry Payment for the signed-in customer's unpaid appointment.
- **UX & error handling**
  - Custom 404 (`app/not-found.tsx`), route error boundary (`app/error.tsx`), and global error fallback (`app/global-error.tsx`).
  - Skeleton loading states, inline error/retry states, and in-page toasts — no `alert()`/`confirm()`.
  - Responsive Google Stitch-inspired salon design system (cream, rose, gold, ink palette; Playfair Display + Plus Jakarta Sans).

---

## Tech Stack

- **Framework:** Next.js 16.5 (App Router, Turbopack, React 19)
- **Language:** TypeScript (strict)
- **Styling:** Tailwind CSS v4, shadcn-style UI primitives, `lucide-react` icons
- **Data fetching:** Client-side `fetch` calls to the Express API via `lib/api/*` (no state library; `useSyncExternalStore` auth store)
- **Images:** `next/image` with remote patterns for Google Stitch, ImgBB (`i.ibb.co`), and Imgur; graceful placeholder fallback on image errors
- **Payments:** Stripe Checkout redirect flow (server-created sessions + verified webhook)

---

## Project Structure

```
app/
  page.tsx                  Home (hero, live featured services, categories, how it works)
  services/                 Browse catalog + service detail/booking (`[id]`)
  sign-in/, sign-up/        Auth pages (Stitch split layout, Google button)
  auth/google/callback/     Google OAuth token landing + role redirect
  dashboard/                Customer dashboard shell, overview, appointments, profile
  admin/                    Admin dashboard shell, overview, services CRUD, appointments,
                            users, transactions, profile
  payment/success|cancel/   Stripe Checkout result landings (read-only)
  not-found.tsx             Custom 404
  error.tsx                 Route error boundary
  global-error.tsx          Root-level global error fallback
components/
  layout/                   Shared Navbar (auth-aware + profile dropdown) and Footer
  home/                     Hero, FeaturedServices, ServiceCategories, HowItWorks
  services/                 ServiceCard, ServicesBrowser, ServicesSkeleton, ServiceDetail
  auth/                     AuthShell, AuthToast, GoogleButton, SignInForm, SignUpForm
  dashboard/                DashboardShell, OverviewView, AppointmentsView, ProfileView, modals
  admin/                    AdminShell, Admin*View components, tables, modals, skeletons
  payment/                  PaymentSuccessCard, PaymentCancelCard, skeleton
  ui/                       shadcn-style primitives
lib/
  api/                      HTTP client + auth, services, appointments, admin API clients
  auth-store.ts             Shared auth store (useSyncExternalStore)
  dashboard/format.ts       Date/price/status formatters
  data/services.ts          Shared service types + static category metadata
```

---

## Install & Run Locally

### Prerequisites

- Node.js 20+
- The SalonBook Express API running locally (see the server repository README)
- MongoDB configured for the server (`salonbook-server/.env`), with services seeded via `npm run seed:services`

### Steps

```bash
# 1. Clone the client repository
git clone https://github.com/BonyAminAIUB/SalonBook-Client.git
cd salonbook-client

# 2. Install dependencies
npm install

# 3. Create a `.env.local` file (or `.env`) in the project root
#    Add the environment variable names listed below with your own values.
#    Example: NEXT_PUBLIC_SERVER_URL=http://localhost:8000

# 4. Start the dev server (http://localhost:3000)
npm run dev
```

### Scripts

```bash
npm run dev      # next dev on http://localhost:3000
npm run build    # production build (typecheck + prerender)
npm run start    # run the production build
npm run lint     # eslint (must stay clean)
```

Start the backend in the sibling `salonbook-server` repo (`npm run dev` on port `8000`) before opening the app so services, auth, bookings, uploads, and payments work.

Demo development accounts (seeded manually in the dev database, password `secret123`):

- `customer@salonbook.dev`
- `admin@salonbook.dev`
- `blocked@salonbook.dev`

---

## Environment Variables (names only)

Add these to `salonbook-client/.env.local` (never commit `.env*` files or real secrets):

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SERVER_URL` | Yes | Base URL of the Express API (defaults to `http://localhost:8000` in `lib/api/http.ts`) |
| `NEXT_PUBLIC_APP_URL` | Optional | Public base URL of the deployed client (reserved for metadata/deployment config) |

Additional names that may appear in a local env template but are **not used by this app's runtime** (they belong to the server or are reserved): `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `MONGODB_URI`. Keep real secrets on the server only.

---

## Notes / Manual Steps

- The backend requires its own configuration for full functionality: `JWT_SECRET` (set a real value in production), `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` for Google sign-in, `IMGBB_API_KEY` for avatar/service image uploads, and `STRIPE_SECRET_KEY`/`STRIPE_WEBHOOK_SECRET` plus webhook forwarding for Stripe Checkout. Until configured, the UI shows clear inline errors/toasts.
- `robots`/live links: add deployment URLs once the client and API are hosted.
- Seed service images may still use temporary Google Stitch placeholder URLs until replaced with ImgBB URLs in the server seed.
