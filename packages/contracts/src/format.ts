import type { BookingStatus } from './domain.js';

/** Human labels for statuses, so every app shows the same words. */
export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  requested: 'Requested',
  assigned: 'Assigned',
  in_progress: 'In progress',
  done: 'Done',
  cancelled: 'Cancelled',
};

export function formatPrice(priceCents: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(priceCents / 100);
}
