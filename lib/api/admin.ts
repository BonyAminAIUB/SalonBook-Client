import { apiRequest, ApiError } from "./http";
import type { Service } from "@/lib/data/services";
import type {
  AppointmentStatus,
  CustomerAppointment,
  PaymentStatus,
} from "./appointments";

export type AdminStats = {
  registeredCustomers: number;
  activeServices: number;
  totalRequests: number;
  pendingAppointments: number;
  confirmedAppointments: number;
  successfulPayments: number;
};

export type AdminServiceInput = {
  serviceName: string;
  category: string;
  description: string;
  price: number;
  duration: number;
  image: string;
  status: "active" | "inactive";
};

export type AdminAppointment = CustomerAppointment & {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
};

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  image: string | null;
  isBlocked: boolean;
  createdAt: string | null;
  appointmentCount: number;
};

export type TransactionStatus = "pending" | "paid" | "failed" | "refunded" | "expired";

export type AdminTransaction = {
  id: string;
  appointmentId: string | null;
  userId: string | null;
  customerName: string;
  customerEmail: string;
  serviceName: string;
  appointmentDate: string;
  timeSlot: string;
  amount: number;
  currency: string;
  stripeSessionId: string;
  paymentIntentId: string | null;
  status: TransactionStatus;
  createdAt: string | null;
  updatedAt: string | null;
};

type RawServiceInput = Partial<Service> & { _id?: string };

type RawAdminAppointment = Partial<AdminAppointment> & {
  serviceName?: string | null;
  serviceCategory?: string | null;
  serviceImage?: string | null;
  customerName?: string | null;
  customerEmail?: string | null;
  customerPhone?: string | null;
};

type RawTransaction = Partial<AdminTransaction>;

const APPOINTMENT_STATUSES: AppointmentStatus[] = [
  "pending",
  "confirmed",
  "cancelled",
  "completed",
];
const PAYMENT_STATUSES: PaymentStatus[] = ["unpaid", "paid", "refunded"];
const TRANSACTION_STATUSES: TransactionStatus[] = [
  "pending",
  "paid",
  "failed",
  "refunded",
  "expired",
];

function normalizeService(raw: RawServiceInput): Service {
  return {
    id: String(raw.id ?? raw._id ?? ""),
    serviceName: String(raw.serviceName ?? ""),
    category: String(raw.category ?? ""),
    price: Number(raw.price ?? 0),
    duration: Number(raw.duration ?? 0),
    description: String(raw.description ?? ""),
    image: String(raw.image ?? ""),
    status: raw.status === "inactive" ? "inactive" : "active",
  };
}

function normalizeAppointment(raw: RawAdminAppointment): AdminAppointment {
  return {
    id: String(raw.id ?? ""),
    userId: raw.userId ?? null,
    serviceId: String(raw.serviceId ?? ""),
    serviceName: String(raw.serviceName ?? ""),
    serviceCategory: String(raw.serviceCategory ?? ""),
    serviceImage: String(raw.serviceImage ?? ""),
    appointmentDate: String(raw.appointmentDate ?? ""),
    timeSlot: String(raw.timeSlot ?? ""),
    notes: String(raw.notes ?? ""),
    status: APPOINTMENT_STATUSES.includes(raw.status as AppointmentStatus)
      ? (raw.status as AppointmentStatus)
      : "pending",
    paymentStatus: PAYMENT_STATUSES.includes(raw.paymentStatus as PaymentStatus)
      ? (raw.paymentStatus as PaymentStatus)
      : "unpaid",
    price: Number(raw.price ?? 0),
    duration: Number(raw.duration ?? 0),
    createdAt: raw.createdAt ?? null,
    updatedAt: raw.updatedAt ?? null,
    customerName: String(raw.customerName ?? ""),
    customerEmail: String(raw.customerEmail ?? ""),
    customerPhone: String(raw.customerPhone ?? ""),
  };
}

function normalizeTransaction(raw: RawTransaction): AdminTransaction {
  return {
    id: String(raw.id ?? ""),
    appointmentId: raw.appointmentId ?? null,
    userId: raw.userId ?? null,
    customerName: String(raw.customerName ?? ""),
    customerEmail: String(raw.customerEmail ?? ""),
    serviceName: String(raw.serviceName ?? ""),
    appointmentDate: String(raw.appointmentDate ?? ""),
    timeSlot: String(raw.timeSlot ?? ""),
    amount: Number(raw.amount ?? 0),
    currency: String(raw.currency ?? "usd"),
    stripeSessionId: String(raw.stripeSessionId ?? ""),
    paymentIntentId: raw.paymentIntentId ?? null,
    status: TRANSACTION_STATUSES.includes(raw.status as TransactionStatus)
      ? (raw.status as TransactionStatus)
      : "pending",
    createdAt: raw.createdAt ?? null,
    updatedAt: raw.updatedAt ?? null,
  };
}

/* --------------------------------- overview -------------------------------- */

/** GET /api/admin/stats */
export async function fetchAdminStats(
  options: { signal?: AbortSignal } = {}
): Promise<AdminStats> {
  const data = await apiRequest<{ success?: boolean; stats?: Partial<AdminStats> }>(
    "/api/admin/stats",
    { signal: options.signal }
  );
  const stats = data?.stats;
  if (!data?.success || !stats) {
    throw new ApiError("We couldn't load the dashboard statistics. Please try again.");
  }
  return {
    registeredCustomers: Number(stats.registeredCustomers ?? 0),
    activeServices: Number(stats.activeServices ?? 0),
    totalRequests: Number(stats.totalRequests ?? 0),
    pendingAppointments: Number(stats.pendingAppointments ?? 0),
    confirmedAppointments: Number(stats.confirmedAppointments ?? 0),
    successfulPayments: Number(stats.successfulPayments ?? 0),
  };
}

/* --------------------------------- services -------------------------------- */

/** GET /api/admin/services — active and inactive services. */
export async function fetchAdminServices(
  options: { signal?: AbortSignal } = {}
): Promise<Service[]> {
  const data = await apiRequest<{ success?: boolean; services?: RawServiceInput[] }>(
    "/api/admin/services",
    { signal: options.signal }
  );
  if (!data?.success || !Array.isArray(data.services)) {
    throw new ApiError("We couldn't load the services. Please try again.");
  }
  return data.services.map(normalizeService);
}

/** GET /api/admin/services/:id */
export async function fetchAdminServiceById(
  id: string,
  options: { signal?: AbortSignal } = {}
): Promise<Service> {
  const data = await apiRequest<{ success?: boolean; service?: RawServiceInput }>(
    `/api/admin/services/${encodeURIComponent(id)}`,
    { signal: options.signal }
  );
  if (!data?.success || !data.service) {
    throw new ApiError("We couldn't load this service. Please try again.");
  }
  return normalizeService(data.service);
}

/** POST /api/admin/services */
export async function createAdminService(input: AdminServiceInput): Promise<Service> {
  const data = await apiRequest<{ success?: boolean; service?: RawServiceInput }>(
    "/api/admin/services",
    { method: "POST", body: input }
  );
  if (!data?.success || !data.service) {
    throw new ApiError("We couldn't create the service. Please try again.");
  }
  return normalizeService(data.service);
}

/** PATCH /api/admin/services/:id */
export async function updateAdminService(id: string, input: AdminServiceInput): Promise<Service> {
  const data = await apiRequest<{ success?: boolean; service?: RawServiceInput }>(
    `/api/admin/services/${encodeURIComponent(id)}`,
    { method: "PATCH", body: input }
  );
  if (!data?.success || !data.service) {
    throw new ApiError("We couldn't update the service. Please try again.");
  }
  return normalizeService(data.service);
}

/** PATCH /api/admin/services/:id/status */
export async function setAdminServiceStatus(
  id: string,
  status: "active" | "inactive"
): Promise<Service> {
  const data = await apiRequest<{ success?: boolean; service?: RawServiceInput }>(
    `/api/admin/services/${encodeURIComponent(id)}/status`,
    { method: "PATCH", body: { status } }
  );
  if (!data?.success || !data.service) {
    throw new ApiError("We couldn't update the service status. Please try again.");
  }
  return normalizeService(data.service);
}

/** DELETE /api/admin/services/:id */
export async function deleteAdminService(id: string): Promise<void> {
  const data = await apiRequest<{ success?: boolean }>(
    `/api/admin/services/${encodeURIComponent(id)}`,
    { method: "DELETE" }
  );
  if (!data?.success) {
    throw new ApiError("We couldn't delete the service. Please try again.");
  }
}

/** Upload a service image to the server's ImgBB endpoint (never a URL input). */
export async function uploadServiceImage(dataUrl: string): Promise<string> {
  const data = await apiRequest<{ success?: boolean; url?: string }>(
    "/api/auth/upload-avatar",
    {
      method: "POST",
      body: { image: dataUrl },
      timeoutMs: 30000,
    }
  );
  if (!data?.success || !data.url) {
    throw new ApiError("We couldn't upload the service image. Please try again.");
  }
  return data.url;
}

/* ------------------------------- appointments ------------------------------ */

/** GET /api/admin/appointments */
export async function fetchAdminAppointments(
  options: { signal?: AbortSignal } = {}
): Promise<AdminAppointment[]> {
  const data = await apiRequest<{
    success?: boolean;
    appointments?: RawAdminAppointment[];
  }>("/api/admin/appointments", { signal: options.signal });
  if (!data?.success || !Array.isArray(data.appointments)) {
    throw new ApiError("We couldn't load appointments. Please try again.");
  }
  return data.appointments.map(normalizeAppointment);
}

/** PATCH /api/admin/appointments/:id/confirm — PENDING only. */
export async function confirmAdminAppointment(id: string): Promise<AdminAppointment> {
  const data = await apiRequest<{
    success?: boolean;
    appointment?: RawAdminAppointment;
  }>(`/api/admin/appointments/${encodeURIComponent(id)}/confirm`, {
    method: "PATCH",
  });
  if (!data?.success || !data.appointment) {
    throw new ApiError("We couldn't confirm this appointment. Please try again.");
  }
  return normalizeAppointment(data.appointment);
}

/** PATCH /api/admin/appointments/:id/cancel — PENDING or CONFIRMED. */
export async function cancelAdminAppointment(id: string): Promise<AdminAppointment> {
  const data = await apiRequest<{
    success?: boolean;
    appointment?: RawAdminAppointment;
  }>(`/api/admin/appointments/${encodeURIComponent(id)}/cancel`, {
    method: "PATCH",
  });
  if (!data?.success || !data.appointment) {
    throw new ApiError("We couldn't cancel this appointment. Please try again.");
  }
  return normalizeAppointment(data.appointment);
}

/* ---------------------------------- users ---------------------------------- */

/** GET /api/admin/users — registered customer accounts. */
export async function fetchAdminUsers(
  options: { signal?: AbortSignal } = {}
): Promise<AdminUser[]> {
  const data = await apiRequest<{
    success?: boolean;
    users?: Array<Partial<AdminUser> & { id?: string | null }>;
  }>("/api/admin/users", { signal: options.signal });
  if (!data?.success || !Array.isArray(data.users)) {
    throw new ApiError("We couldn't load registered customers. Please try again.");
  }
  return data.users.map((user) => ({
    id: String(user.id ?? ""),
    name: String(user.name ?? ""),
    email: String(user.email ?? ""),
    phone: String(user.phone ?? ""),
    image: typeof user.image === "string" && user.image ? user.image : null,
    isBlocked: Boolean(user.isBlocked),
    createdAt: user.createdAt ?? null,
    appointmentCount: Number(user.appointmentCount ?? 0),
  }));
}

/** PATCH /api/admin/users/:id/block */
export async function setAdminUserBlocked(
  id: string,
  isBlocked: boolean
): Promise<Omit<AdminUser, "appointmentCount">> {
  const data = await apiRequest<{
    success?: boolean;
    user?: Partial<AdminUser>;
  }>(`/api/admin/users/${encodeURIComponent(id)}/block`, {
    method: "PATCH",
    body: { isBlocked },
  });
  if (!data?.success || !data.user) {
    throw new ApiError("We couldn't update this customer's account. Please try again.");
  }
  const user = data.user;
  return {
    id: String(user.id ?? id),
    name: String(user.name ?? ""),
    email: String(user.email ?? ""),
    phone: String(user.phone ?? ""),
    image: typeof user.image === "string" && user.image ? user.image : null,
    isBlocked: Boolean(user.isBlocked),
    createdAt: user.createdAt ?? null,
  };
}

/* ------------------------------- transactions ------------------------------ */

/** GET /api/admin/transactions — read-only Stripe payment log. */
export async function fetchAdminTransactions(
  options: { signal?: AbortSignal } = {}
): Promise<AdminTransaction[]> {
  const data = await apiRequest<{
    success?: boolean;
    transactions?: RawTransaction[];
  }>("/api/admin/transactions", { signal: options.signal });
  if (!data?.success || !Array.isArray(data.transactions)) {
    throw new ApiError("We couldn't load transactions. Please try again.");
  }
  return data.transactions.map(normalizeTransaction);
}
