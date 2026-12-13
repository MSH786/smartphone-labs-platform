'use client';

import { BOOKING_STATUS_LABELS, BookingStatusSchema } from '@spl/contracts';
import type { BookingStatus } from '@spl/contracts';
import { useState } from 'react';
import { BookingsTable } from '@/components/BookingsTable';
import { Empty, ErrorState, Loading } from '@/components/State';
import { api } from '@/lib/api';
import { useAsync } from '@/lib/useAsync';

async function loadLookups() {
  const [services, partners] = await Promise.all([
    api.adminListServices(),
    api.adminListPartners(),
  ]);
  if (!services.ok) return services;
  if (!partners.ok) return partners;
  return { ok: true as const, data: { services: services.data, partners: partners.data } };
}

export function BookingsPanel() {
  const [filter, setFilter] = useState<BookingStatus | ''>('');
  const lookups = useAsync(loadLookups);
  const bookings = useAsync(() => api.adminListBookings(filter || undefined), [filter]);

  async function onAssign(bookingId: string, partnerId: string) {
    const result = await api.adminAssignBooking(bookingId, { partnerId });
    if (!result.ok) return result.error.message;
    bookings.reload();
    return null;
  }

  let body;
  if (bookings.state.status === 'error') {
    body = <ErrorState message={bookings.state.message} onRetry={bookings.reload} />;
  } else if (lookups.state.status === 'error') {
    body = <ErrorState message={lookups.state.message} onRetry={lookups.reload} />;
  } else if (bookings.state.status === 'loading' || lookups.state.status === 'loading') {
    body = <Loading label="Loading bookings…" />;
  } else if (bookings.state.data.length === 0) {
    body = <Empty>No bookings match this filter.</Empty>;
  } else {
    body = (
      <BookingsTable
        bookings={bookings.state.data}
        services={lookups.state.data.services}
        partners={lookups.state.data.partners}
        onAssign={onAssign}
      />
    );
  }

  return (
    <>
      <div className="toolbar">
        <label htmlFor="status-filter">Status</label>
        <select
          id="status-filter"
          value={filter}
          onChange={(e) => {
            const parsed = BookingStatusSchema.safeParse(e.target.value);
            setFilter(parsed.success ? parsed.data : '');
          }}
        >
          <option value="">All</option>
          {BookingStatusSchema.options.map((status) => (
            <option key={status} value={status}>
              {BOOKING_STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </div>
      {body}
    </>
  );
}
