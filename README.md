# SalonBook – Salon Appointment Booking Platform

SalonBook is a modern, responsive salon appointment booking platform designed to make salon service discovery and appointment management simple and convenient. Customers can explore available salon services, search and filter services, book appointments, track their booking status, and complete payments securely through Stripe Checkout.

The platform provides separate dashboards for customers and administrators, offering role-based access and dedicated tools for managing appointments, salon services, customers, and payment transactions.

## Live Website

🌐 **Client Application:** https://salonbook-client-bony8.vercel.app

## Project Repositories

- **Client Repository:** https://github.com/BonyAminAIUB/SalonBook-Client
- **Server Repository:** https://github.com/BonyAminAIUB/SalonBook-Server

## Key Features

### 1. Home Page
- Modern salon-themed landing page with a responsive hero section.
- Dynamically displayed featured salon services.
- Service categories for easy navigation.
- How It Works section to guide customers through the booking process.

### 2. Browse Salon Services
- Explore available salon services without authentication.
- Search services by name.
- Filter services by category.
- Sort services by price and name.
- View service information, pricing, duration, and images.
- Display only active services.

### 3. Authentication System
- Secure email and password registration and login.
- Google OAuth authentication.
- Password validation with uppercase and lowercase letter requirements.
- Role-based authentication and authorization.
- Automatic redirection based on user roles.
- Authentication-aware navigation and profile dropdown.

### 4. Service Details & Appointment Booking
- View complete salon service information.
- Protected service details and booking functionality.
- Select appointment dates and available time slots.
- Add optional messages when requesting appointments.
- Prevent duplicate active appointments for the same date and time slot.
- Restrict appointment booking for administrators and blocked users.

### 5. Customer Dashboard
- Overview with appointment statistics.
- View personal appointment history.
- Track pending, confirmed, and cancelled appointments.
- View appointment and payment details.
- Cancel pending appointment requests.
- Pay for confirmed appointments through Stripe Checkout.
- Update personal profile information.

### 6. Admin Dashboard
- Overview with platform statistics.
- Add, update, delete, and manage salon services.
- Activate or deactivate services.
- Upload service images.
- View and manage all appointment requests.
- Confirm pending appointments or cancel appointments.
- View registered customers.
- Block and unblock customer accounts.
- Monitor payment transactions.
- Manage administrator profile information.

### 7. Secure Payment Integration
- Stripe Checkout integration for appointment payments.
- Payment available only for confirmed and unpaid appointments.
- Dedicated payment success and cancellation pages.
- Verified Stripe webhook-based payment confirmation.
- Automatic appointment payment status updates after successful webhook verification.
- Transaction history available in the admin dashboard.

### 8. User Experience & Responsiveness
- Fully responsive interface for desktop, tablet, and mobile devices.
- Reusable UI components.
- Loading skeletons and meaningful loading states.
- Toast notifications for successful and unsuccessful operations.
- Custom error handling and fallback pages.
- Confirmation dialogs for important actions.
- Clean, consistent salon-themed design.

## Technology Stack

| Category | Technologies |
|---|---|
| Framework | Next.js 16 (App Router) |
| Programming Language | TypeScript |
| UI Library | React 19 |
| Styling | Tailwind CSS v4 |
| UI Components | shadcn-style UI primitives |
| Icons | Lucide React |
| Authentication | Better Auth, JWT, Google OAuth |
| API Communication | REST API, Fetch API |
| Payment Integration | Stripe Checkout |
| Image Optimization | Next.js Image |
| Deployment | Vercel |
| Code Quality | ESLint |

## Installation & Setup

Follow these steps to run the SalonBook client application locally.

### Prerequisites

Make sure you have the following installed:

- Node.js 20 or later
- npm
- Git
- A running SalonBook backend server

### 1. Clone the Repository

```bash
git clone https://github.com/BonyAminAIUB/SalonBook-Client.git
```

### 2. Navigate to the Project Directory

```bash
cd SalonBook-Client
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory and configure the required environment variables.

```env
NEXT_PUBLIC_SERVER_URL=http://localhost:8000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Environment Variables:**

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SERVER_URL` | Base URL of the SalonBook backend API |
| `NEXT_PUBLIC_APP_URL` | Base URL of the client application |

Use the appropriate production URLs when deploying the application.

**Important:** Never commit `.env` or `.env.local` files or expose sensitive credentials in the repository. Backend secrets and private API credentials must remain in the server environment.

### 5. Run the Development Server

```bash
npm run dev
```

Open your browser and visit:

```text
http://localhost:3000
```

Make sure the backend server is running before using features that require API communication.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Builds the application for production |
| `npm run start` | Starts the production server |
| `npm run lint` | Runs ESLint to check code quality |

## Project Structure

```text
SalonBook-Client/
│
├── app/
│   ├── admin/                 # Admin dashboard and management pages
│   ├── auth/                  # Authentication callback routes
│   ├── dashboard/             # Customer dashboard pages
│   ├── payment/                # Payment success and cancel pages
│   ├── services/               # Service listing and details
│   ├── sign-in/                # Sign-in page
│   ├── sign-up/                # Sign-up page
│   ├── error.tsx               # Route error boundary
│   ├── global-error.tsx        # Global error fallback
│   ├── not-found.tsx           # Custom 404 page
│   ├── layout.tsx              # Root layout
│   └── page.tsx                # Home page
│
├── components/
│   ├── admin/                  # Admin dashboard components
│   ├── auth/                   # Authentication components
│   ├── dashboard/              # Customer dashboard components
│   ├── home/                   # Home page components
│   ├── layout/                 # Navbar and footer
│   ├── payment/                # Payment components
│   ├── services/               # Service components
│   └── ui/                     # Reusable UI components
│
├── lib/
│   ├── api/                    # API communication and services
│   ├── dashboard/              # Dashboard utilities
│   ├── data/                   # Shared application data
│   └── auth-store.ts           # Authentication state management
│
├── public/                     # Static assets
│
├── .gitignore
├── next.config.ts
├── package.json
└── tsconfig.json
```

## Backend Integration

The SalonBook client communicates with a separate Express.js backend through REST APIs.

The backend handles:

- User authentication and JWT verification.
- Role-based authorization.
- Salon service management.
- Appointment creation and management.
- Customer management.
- Image uploads through ImgBB.
- Stripe Checkout session creation.
- Stripe webhook verification.
- Payment transaction management.

**Backend Repository:** https://github.com/BonyAminAIUB/SalonBook-Server

**Backend Local URL:** `http://localhost:8000`

## Security Considerations

- Protected routes require authentication.
- Admin and customer dashboards have separate access permissions.
- Backend APIs perform server-side role verification.
- JWT tokens are used for authenticated API requests.
- Blocked users cannot access protected platform features.
- Sensitive credentials are managed through environment variables.
- Payment status is updated only after verified Stripe webhook events.
- Customers cannot modify their own roles or account blocking status.

## Deployment

The client application is deployed on Vercel.

**Live Application:** https://salonbook-client-bony8.vercel.app

For production deployment, configure the appropriate environment variables and ensure that the backend API is accessible from the deployed client application.

---

**Developed as Assignment 9 – Category 002**

**Project:** SalonBook – Salon Appointment Booking Platform

**Frontend Developer:** Md Bony Amin