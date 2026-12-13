import type { Result } from '@spl/api-client';
import type { Booking } from '@spl/contracts';
import { api } from './api';

export interface AssignedBookings {
  bookings: Booking[];
  serviceNames: Map<string, string>;
}

/** Assigned bookings plus service names for display. */
export async function loadAssignedBookings(): Promise<Result<AssignedBookings>> {
  const [bookings, services] = await Promise.all([api.listAssignedBookings(), api.listServices()]);
  if (!bookings.ok) return bookings;
  const serviceNames = new Map(
    services.ok ? services.data.map((s) => [s.id, s.name] as const) : [],
  );
  return { ok: true, data: { bookings: bookings.data, serviceNames } };
}
