import { Injectable } from '@nestjs/common';
import type { Booking } from '@spl/contracts';
import { randomUUID } from 'node:crypto';

export type NewBooking = Omit<Booking, 'id' | 'createdAt'>;

/** Storage interface. Swap the in-memory class for a PostgreSQL one without touching controllers. */
export abstract class BookingsRepository {
  abstract findAll(): Promise<Booking[]>;
  abstract findById(id: string): Promise<Booking | undefined>;
  abstract create(input: NewBooking): Promise<Booking>;
  abstract update(id: string, patch: Partial<NewBooking>): Promise<Booking | undefined>;
}

const day = 24 * 60 * 60 * 1000;
const at = (offsetDays: number) => new Date(Date.now() + offsetDays * day).toISOString();

export function seedBookings(): Booking[] {
  return [
    {
      id: 'b-1001',
      serviceId: 's-screen',
      customerId: 'u-customer-1',
      partnerId: 'u-partner-1',
      status: 'assigned',
      scheduledAt: at(1),
      createdAt: at(-2),
    },
    {
      id: 'b-1002',
      serviceId: 's-battery',
      customerId: 'u-customer-1',
      status: 'requested',
      scheduledAt: at(3),
      createdAt: at(-1),
    },
    {
      id: 'b-1003',
      serviceId: 's-diagnostic',
      customerId: 'u-customer-2',
      partnerId: 'u-partner-1',
      status: 'in_progress',
      scheduledAt: at(0),
      createdAt: at(-3),
    },
    {
      id: 'b-1004',
      serviceId: 's-screen',
      customerId: 'u-customer-2',
      partnerId: 'u-partner-2',
      status: 'done',
      scheduledAt: at(-5),
      createdAt: at(-7),
    },
  ];
}

@Injectable()
export class InMemoryBookingsRepository extends BookingsRepository {
  private readonly bookings = seedBookings();

  async findAll() {
    return this.bookings
      .map((b) => ({ ...b }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async findById(id: string) {
    const found = this.bookings.find((b) => b.id === id);
    return found ? { ...found } : undefined;
  }

  async create(input: NewBooking) {
    const booking: Booking = {
      ...input,
      id: `b-${randomUUID().slice(0, 8)}`,
      createdAt: new Date().toISOString(),
    };
    this.bookings.push(booking);
    return { ...booking };
  }

  async update(id: string, patch: Partial<NewBooking>) {
    const index = this.bookings.findIndex((b) => b.id === id);
    const current = this.bookings[index];
    if (!current) return undefined;
    const updated: Booking = { ...current, ...patch };
    this.bookings[index] = updated;
    return { ...updated };
  }
}
