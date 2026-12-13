import { describe, expect, it } from 'vitest';
import {
  BookingSchema,
  CreateBookingRequestSchema,
  UpsertServiceRequestSchema,
  canTransition,
  formatPrice,
} from './index.js';

describe('BookingSchema', () => {
  const valid = {
    id: 'b1',
    serviceId: 's1',
    customerId: 'u-customer-1',
    status: 'requested',
    scheduledAt: '2026-12-20T10:00:00.000Z',
    createdAt: '2026-12-13T10:00:00.000Z',
  };

  it('accepts a valid booking without a partner', () => {
    expect(BookingSchema.parse(valid)).toEqual(valid);
  });

  it('rejects an unknown status', () => {
    expect(BookingSchema.safeParse({ ...valid, status: 'lost' }).success).toBe(false);
  });
});

describe('request schemas', () => {
  it('rejects a booking request with a non-ISO date', () => {
    const result = CreateBookingRequestSchema.safeParse({
      serviceId: 's1',
      scheduledAt: 'tomorrow',
    });
    expect(result.success).toBe(false);
  });

  it('gives a readable message for a negative price', () => {
    const result = UpsertServiceRequestSchema.safeParse({
      name: 'Screen repair',
      description: '',
      priceCents: -1,
      active: true,
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe('Price cannot be negative');
  });
});

describe('status transitions', () => {
  it('allows the happy path and blocks going backwards', () => {
    expect(canTransition('requested', 'assigned')).toBe(true);
    expect(canTransition('assigned', 'in_progress')).toBe(true);
    expect(canTransition('in_progress', 'done')).toBe(true);
    expect(canTransition('done', 'requested')).toBe(false);
    expect(canTransition('cancelled', 'assigned')).toBe(false);
  });
});

describe('formatPrice', () => {
  it('formats paisa as rupees', () => {
    expect(formatPrice(250000)).toBe('Rs\u00a02,500');
  });
});
