'use client';

import { formatPrice } from '@spl/contracts';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Empty, ErrorState, Loading } from '@/components/State';
import { api } from '@/lib/api';
import {
  defaultBookingForm,
  toCreateBookingRequest,
  type BookingFormErrors,
  type BookingFormValues,
} from '@/lib/bookingForm';
import { useAsync } from '@/lib/useAsync';

export function BookingForm({ serviceId }: { serviceId: string }) {
  const router = useRouter();
  const { state, reload } = useAsync(() => api.listServices(), [serviceId]);
  const [values, setValues] = useState<BookingFormValues>(() => defaultBookingForm());
  const [errors, setErrors] = useState<BookingFormErrors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (state.status === 'loading') return <Loading label="Loading service…" />;
  if (state.status === 'error') return <ErrorState message={state.message} onRetry={reload} />;
  const service = state.data.find((s) => s.id === serviceId);
  if (!service) {
    return (
      <Empty>
        Service not found. <Link href="/services">Back to services</Link>
      </Empty>
    );
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (saving) return;
    setApiError(null);
    const parsed = toCreateBookingRequest(serviceId, values);
    if (!parsed.ok) {
      setErrors(parsed.errors);
      return;
    }
    setErrors({});
    setSaving(true);
    const result = await api.createBooking(parsed.request);
    setSaving(false);
    if (!result.ok) {
      // Keep the user's input so they can retry.
      setApiError(result.error.message);
      return;
    }
    router.push('/bookings');
  }

  const formError = errors.form ?? apiError;

  return (
    <form className="card" onSubmit={onSubmit} noValidate aria-labelledby="book-heading">
      <h1 id="book-heading">Book {service.name}</h1>
      <p className="muted">
        {service.description} <strong>{formatPrice(service.priceCents)}</strong>
      </p>
      <div aria-live="polite">
        {formError ? (
          <p role="alert" className="alert">
            {formError}
          </p>
        ) : null}
      </div>
      <div className="field">
        <label htmlFor="date">Date</label>
        <input
          id="date"
          type="date"
          value={values.date}
          aria-invalid={errors.date ? true : undefined}
          aria-describedby={errors.date ? 'date-error' : undefined}
          onChange={(e) => setValues({ ...values, date: e.target.value })}
        />
        {errors.date ? (
          <span id="date-error" className="field-error">
            {errors.date}
          </span>
        ) : null}
      </div>
      <div className="field">
        <label htmlFor="time">Time</label>
        <input
          id="time"
          type="time"
          value={values.time}
          aria-invalid={errors.time ? true : undefined}
          aria-describedby={errors.time ? 'time-error' : undefined}
          onChange={(e) => setValues({ ...values, time: e.target.value })}
        />
        {errors.time ? (
          <span id="time-error" className="field-error">
            {errors.time}
          </span>
        ) : null}
      </div>
      <button type="submit" className="btn primary" disabled={saving}>
        {saving ? 'Booking…' : 'Confirm booking'}
      </button>
    </form>
  );
}
