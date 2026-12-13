'use client';

import type { Booking, Service, User } from '@spl/contracts';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { StatusBadge } from '@/components/StatusBadge';

export interface BookingRowContext {
  booking: Booking;
  service?: Service;
  partners: User[];
  /** Resolves with an error message, or null on success. */
  onAssign: (bookingId: string, partnerId: string) => Promise<string | null>;
}

interface Column {
  key: string;
  header: string;
  render: (ctx: BookingRowContext) => ReactNode;
}

/** Assigning is only allowed while a booking is still waiting for (or has) a partner. */
const ASSIGNABLE = ['requested', 'assigned'] as const;

function AssignCell({ booking, partners, onAssign }: BookingRowContext) {
  const [partnerId, setPartnerId] = useState(booking.partnerId ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!(ASSIGNABLE as readonly string[]).includes(booking.status)) {
    return (
      <>{partners.find((p) => p.id === booking.partnerId)?.name ?? booking.partnerId ?? '—'}</>
    );
  }

  async function assign() {
    setSaving(true);
    setError(null);
    const message = await onAssign(booking.id, partnerId);
    setSaving(false);
    if (message) setError(message);
  }

  return (
    <div>
      <div className="inline">
        <select
          aria-label={`Partner for booking ${booking.id}`}
          value={partnerId}
          onChange={(e) => setPartnerId(e.target.value)}
        >
          <option value="">Choose partner…</option>
          {partners.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="btn"
          disabled={!partnerId || saving}
          aria-label={`Assign booking ${booking.id}`}
          onClick={assign}
        >
          {saving ? 'Assigning…' : 'Assign'}
        </button>
      </div>
      {error ? (
        <span role="alert" className="field-error">
          {error}
        </span>
      ) : null}
    </div>
  );
}

/**
 * One entry per Booking field, so adding a field to the contract is a compile error until
 * it gets a column here (or an explicit `null` to hide it).
 */
const COLUMN_BY_FIELD: Record<keyof Booking, Column | null> = {
  id: { key: 'booking', header: 'Booking', render: ({ booking }) => booking.id },
  serviceId: {
    key: 'service',
    header: 'Service',
    render: ({ booking, service }) => service?.name ?? booking.serviceId,
  },
  customerId: {
    key: 'customer',
    header: 'Customer id',
    render: ({ booking }) => booking.customerId,
  },
  scheduledAt: {
    key: 'scheduled',
    header: 'Scheduled',
    render: ({ booking }) => new Date(booking.scheduledAt).toLocaleString(),
  },
  status: {
    key: 'status',
    header: 'Status',
    render: ({ booking }) => <StatusBadge status={booking.status} />,
  },
  partnerId: { key: 'partner', header: 'Partner/Assign', render: (ctx) => <AssignCell {...ctx} /> },
  createdAt: null,
};

const COLUMNS = Object.values(COLUMN_BY_FIELD).filter((c): c is Column => c !== null);

interface Props {
  bookings: Booking[];
  services: Service[];
  partners: User[];
  onAssign: BookingRowContext['onAssign'];
}

export function BookingsTable({ bookings, services, partners, onAssign }: Props) {
  const serviceById = new Map(services.map((s) => [s.id, s]));
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {COLUMNS.map((col) => (
              <th key={col.key} scope="col">
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {bookings.map((booking) => (
            <tr key={booking.id}>
              {COLUMNS.map((col) => (
                <td key={col.key}>
                  {col.render({
                    booking,
                    service: serviceById.get(booking.serviceId),
                    partners,
                    onAssign,
                  })}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
