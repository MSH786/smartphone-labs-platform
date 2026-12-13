'use client';

import { formatPrice } from '@spl/contracts';
import Link from 'next/link';
import { RequireAuth } from '@/components/RequireAuth';
import { Empty, ErrorState, Loading } from '@/components/State';
import { StatusBadge } from '@/components/StatusBadge';
import { api } from '@/lib/api';
import { useAsync } from '@/lib/useAsync';

async function loadAll() {
  const [bookings, services] = await Promise.all([api.listMyBookings(), api.listServices()]);
  if (!bookings.ok) return bookings;
  // Service names are a nicety: fall back to ids if that call fails.
  const names = new Map(services.ok ? services.data.map((s) => [s.id, s] as const) : []);
  return { ok: true as const, data: { bookings: bookings.data, names } };
}

function MyBookings() {
  const { state, reload } = useAsync(loadAll);

  if (state.status === 'loading') return <Loading label="Loading bookings…" />;
  if (state.status === 'error') return <ErrorState message={state.message} onRetry={reload} />;
  const { bookings, names } = state.data;
  if (bookings.length === 0) {
    return (
      <Empty>
        You have no bookings yet. <Link href="/services">Browse services</Link>
      </Empty>
    );
  }

  return (
    <ul className="list">
      {bookings.map((booking) => {
        const service = names.get(booking.serviceId);
        return (
          <li key={booking.id} className="card row">
            <div>
              <strong>{service?.name ?? booking.serviceId}</strong>
              <div className="muted">
                {new Date(booking.scheduledAt).toLocaleString()}
                {service ? ` · ${formatPrice(service.priceCents)}` : ''}
              </div>
            </div>
            <StatusBadge status={booking.status} />
          </li>
        );
      })}
    </ul>
  );
}

export default function BookingsPage() {
  return (
    <RequireAuth>
      <h1>My bookings</h1>
      <MyBookings />
    </RequireAuth>
  );
}
