import { apiRequest, ApiError } from "./http";

/** One row of the availability grid returned by the backend. */
export type TimeSlotInfo = {
  slot: string;
  bookedCount: number;
  available: boolean;
};

/** GET /api/appointments/availability?date=YYYY-MM-DD */
export async function fetchAvailability(
  date: string,
  options: { signal?: AbortSignal } = {}
): Promise<TimeSlotInfo[]> {
  const data = await apiRequest<{
    success?: boolean;
    slots?: TimeSlotInfo[];
  }>(`/api/appointments/availability?date=${encodeURIComponent(date)}`, {
    signal: options.signal,
  });

  if (!data?.success || !Array.isArray(data.slots)) {
    throw new ApiError("We couldn't check availability for that date.");
  }

  return data.slots;
}

export type AppointmentStatus = "pending" | "confirmed" | "cancelled" | "completed";
export type PaymentStatus = "unpaid" | "paid" | "refunded";

/** Appointment shape returned to the customer dashboard. */
export type CustomerAppointment = {
  id: string;
  userId?: string | null;
  serviceId: string;
  serviceName: string;
  serviceCategory: string;
  serviceImage: string;
  appointmentDate: string; // YYYY-MM-DD
  timeSlot: string;
  notes: string;
  status: AppointmentStatus;
  paymentStatus: PaymentStatus;
  price: number;
  duration: number;
  createdAt?: string | null;
  updatedAt?: string | null;
};

export type CreatedAppointment = CustomerAppointment;

type RawAppointment = Partial<CustomerAppointment> & {
  serviceName?: string | null;
  serviceCategory?: string | null;
  serviceImage?: string | null;
};

const APPOINTMENT_STATUSES: AppointmentStatus[] = [
  "pending",
  "confirmed",
  "cancelled",
  "completed",
];
const PAYMENT_STATUSES: PaymentStatus[] = ["unpaid", "paid", "refunded"];

function normalizeAppointment(raw: RawAppointment): CustomerAppointment {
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
  };
}

export type CreateAppointmentInput = {
  serviceId: string;
  appointmentDate: string; // YYYY-MM-DD
  timeSlot: string;
  notes?: string;
};

/**
 * POST /api/appointments — requires a signed-in customer (JWT).
 * The backend assigns `status: "pending"` and `paymentStatus: "unpaid"`.
 * Rejects with `ApiError` (409 SLOT_TAKEN for booking conflicts).
 */
export async function createAppointment(
  input: CreateAppointmentInput
): Promise<CreatedAppointment> {
  const data = await apiRequest<{
    success?: boolean;
    appointment?: RawAppointment;
  }>("/api/appointments", {
    method: "POST",
    body: input,
  });

  if (!data?.success || !data.appointment) {
    throw new ApiError("We couldn't submit your appointment request. Please try again.");
  }

  return normalizeAppointment(data.appointment);
}

/** GET /api/appointments/mine — the signed-in customer's own appointments. */
export async function fetchMyAppointments(
  options: { signal?: AbortSignal } = {}
): Promise<CustomerAppointment[]> {
  const data = await apiRequest<{
    success?: boolean;
    appointments?: RawAppointment[];
  }>("/api/appointments/mine", { signal: options.signal });

  if (!data?.success || !Array.isArray(data.appointments)) {
    throw new ApiError("We couldn't load your appointments. Please try again.");
  }

  return data.appointments.map(normalizeAppointment);
}

/** PATCH /api/appointments/:id/cancel — cancels a PENDING appointment (owner only). */
export async function cancelAppointment(id: string): Promise<CustomerAppointment> {
  const data = await apiRequest<{
    success?: boolean;
    appointment?: RawAppointment;
  }>(`/api/appointments/${encodeURIComponent(id)}/cancel`, {
    method: "PATCH",
  });

  if (!data?.success || !data.appointment) {
    throw new ApiError("We couldn't cancel this appointment. Please try again.");
  }

  return normalizeAppointment(data.appointment);
}

/**
 * POST /api/appointments/:id/checkout — creates a Stripe Checkout Session for
 * a CONFIRMED + UNPAID appointment and returns the hosted checkout URL.
 */
export async function createCheckoutSessionUrl(id: string): Promise<string> {
  const data = await apiRequest<{
    success?: boolean;
    url?: string;
    sessionId?: string | null;
  }>(`/api/appointments/${encodeURIComponent(id)}/checkout`, {
    method: "POST",
    timeoutMs: 30000,
  });

  const url = typeof data?.url === "string" ? data.url : "";
  if (!data?.success || !/^https?:\/\//i.test(url)) {
    throw new ApiError("We couldn't start the payment session. Please try again.");
  }

  return url;
}
