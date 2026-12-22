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

export type CreateAppointmentInput = {
  serviceId: string;
  appointmentDate: string; // YYYY-MM-DD
  timeSlot: string;
  notes?: string;
};

/** The appointment returned by POST /api/appointments (always pending/unpaid). */
export type CreatedAppointment = {
  id: string;
  serviceId: string;
  serviceName: string;
  appointmentDate: string;
  timeSlot: string;
  notes: string;
  status: "pending" | "confirmed" | "cancelled" | "completed";
  paymentStatus: "unpaid" | "paid" | "refunded";
  price: number;
  duration: number;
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
    appointment?: CreatedAppointment;
  }>("/api/appointments", {
    method: "POST",
    body: input,
  });

  if (!data?.success || !data.appointment) {
    throw new ApiError("We couldn't submit your appointment request. Please try again.");
  }

  return data.appointment;
}
