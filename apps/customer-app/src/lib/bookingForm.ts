import { CreateBookingRequestSchema, type CreateBookingRequest } from '@spl/contracts';

export interface BookingFormValues {
  date: string; // YYYY-MM-DD
  time: string; // HH:MM (24h)
}

export type BookingFormErrors = Partial<Record<keyof BookingFormValues | 'form', string>>;

export function defaultBookingForm(now = new Date()): BookingFormValues {
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    date: `${tomorrow.getFullYear()}-${pad(tomorrow.getMonth() + 1)}-${pad(tomorrow.getDate())}`,
    time: '10:00',
  };
}

/**
 * Turns form input into a CreateBookingRequest, validated by the shared contract.
 * Returns field errors instead when the input is not valid.
 */
export function toCreateBookingRequest(
  serviceId: string,
  values: BookingFormValues,
  now = new Date(),
): { ok: true; request: CreateBookingRequest } | { ok: false; errors: BookingFormErrors } {
  const errors: BookingFormErrors = {};
  if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date)) errors.date = 'Use the format YYYY-MM-DD';
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(values.time)) errors.time = 'Use 24h format HH:MM';
  if (errors.date || errors.time) return { ok: false, errors };

  const scheduled = new Date(`${values.date}T${values.time}:00`);
  if (Number.isNaN(scheduled.getTime())) return { ok: false, errors: { date: 'Not a real date' } };
  if (scheduled.getTime() <= now.getTime()) {
    return { ok: false, errors: { date: 'Pick a time in the future' } };
  }

  // Typed against the contract: a new required field is a compile error here.
  const body: CreateBookingRequest = { serviceId, scheduledAt: scheduled.toISOString() };
  const parsed = CreateBookingRequestSchema.safeParse(body);
  if (!parsed.success) {
    return { ok: false, errors: { form: parsed.error.issues[0]?.message ?? 'Invalid booking' } };
  }
  return { ok: true, request: parsed.data };
}
