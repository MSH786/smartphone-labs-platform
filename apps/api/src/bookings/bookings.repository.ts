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
/** ISO timestamp `dayOffset` days from today, at a realistic local hour. */
const at = (dayOffset: number, hour: number) => {
  const d = new Date(Date.now() + dayOffset * day);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
};

export function seedBookings(): Booking[] {
  return [
    {
      id: 'b-1001',
      serviceId: 's-ac-repair',
      customerId: 'u-customer-1',
      partnerId: 'u-partner-1',
      status: 'assigned',
      scheduledAt: at(1, 10),
      createdAt: at(-2, 15),
    },
    {
      id: 'b-1002',
      serviceId: 's-plumbing',
      customerId: 'u-customer-1',
      status: 'requested',
      scheduledAt: at(3, 14),
      createdAt: at(-1, 18),
    },
    {
      id: 'b-1003',
      serviceId: 's-electrician',
      customerId: 'u-customer-2',
      partnerId: 'u-partner-1',
      status: 'in_progress',
      scheduledAt: at(0, 9),
      createdAt: at(-3, 11),
    },
    {
      id: 'b-1004',
      serviceId: 's-appliance-repair',
      customerId: 'u-customer-2',
      partnerId: 'u-partner-2',
      status: 'done',
      scheduledAt: at(-4, 11),
      createdAt: at(-7, 10),
    },
    {
      id: 'b-1005',
      serviceId: 's-home-cleaning',
      customerId: 'u-customer-3',
      status: 'requested',
      scheduledAt: at(2, 9),
      createdAt: at(0, 8),
    },
    {
      id: 'b-1006',
      serviceId: 's-pest-control',
      customerId: 'u-customer-3',
      partnerId: 'u-partner-3',
      status: 'assigned',
      scheduledAt: at(4, 15),
      createdAt: at(-2, 12),
    },
    {
      id: 'b-1007',
      serviceId: 's-car-wash',
      customerId: 'u-customer-1',
      partnerId: 'u-partner-1',
      status: 'done',
      scheduledAt: at(-2, 16),
      createdAt: at(-5, 13),
    },
    {
      id: 'b-1008',
      serviceId: 's-ac-repair',
      customerId: 'u-customer-2',
      status: 'requested',
      scheduledAt: at(5, 12),
      createdAt: at(-1, 9),
    },
    {
      id: 'b-1009',
      serviceId: 's-home-cleaning',
      customerId: 'u-customer-1',
      partnerId: 'u-partner-3',
      status: 'in_progress',
      scheduledAt: at(0, 13),
      createdAt: at(-4, 17),
    },
    {
      id: 'b-1010',
      serviceId: 's-electrician',
      customerId: 'u-customer-3',
      partnerId: 'u-partner-2',
      status: 'assigned',
      scheduledAt: at(6, 10),
      createdAt: at(-1, 14),
    },
    {
      id: 'b-1011',
      serviceId: 's-plumbing',
      customerId: 'u-customer-2',
      partnerId: 'u-partner-1',
      status: 'done',
      scheduledAt: at(-1, 17),
      createdAt: at(-6, 10),
    },
    {
      id: 'b-1012',
      serviceId: 's-appliance-repair',
      customerId: 'u-customer-1',
      partnerId: 'u-partner-2',
      status: 'cancelled',
      scheduledAt: at(-1, 18),
      createdAt: at(-3, 16),
    },
    {
      id: 'b-1013',
      serviceId: 's-car-wash',
      customerId: 'u-customer-3',
      status: 'requested',
      scheduledAt: at(8, 11),
      createdAt: at(0, 10),
    },
    {
      id: 'b-1014',
      serviceId: 's-ac-repair',
      customerId: 'u-customer-3',
      partnerId: 'u-partner-1',
      status: 'assigned',
      scheduledAt: at(9, 9),
      createdAt: at(-1, 11),
    },
    {
      id: 'b-1015',
      serviceId: 's-home-cleaning',
      customerId: 'u-customer-2',
      partnerId: 'u-partner-3',
      status: 'cancelled',
      scheduledAt: at(2, 15),
      createdAt: at(-2, 9),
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
