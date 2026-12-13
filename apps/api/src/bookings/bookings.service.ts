import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  BOOKING_STATUS_LABELS,
  canTransition,
  type Booking,
  type BookingStatus,
  type CreateBookingRequest,
} from '@spl/contracts';
import { ServicesRepository } from '../services/services.repository.js';
import { UsersRepository } from '../users/users.repository.js';
import { BookingsRepository } from './bookings.repository.js';

/** All booking rules live here, so customer, partner and admin endpoints share them. */
@Injectable()
export class BookingsService {
  constructor(
    private readonly bookings: BookingsRepository,
    private readonly services: ServicesRepository,
    private readonly users: UsersRepository,
  ) {}

  async create(customerId: string, input: CreateBookingRequest): Promise<Booking> {
    const service = await this.services.findById(input.serviceId);
    if (!service || !service.active) {
      throw new BadRequestException('That service does not exist or is not bookable');
    }
    return this.bookings.create({
      serviceId: input.serviceId,
      customerId,
      status: 'requested',
      scheduledAt: input.scheduledAt,
    });
  }

  async listForCustomer(customerId: string) {
    return (await this.bookings.findAll()).filter((b) => b.customerId === customerId);
  }

  async listForPartner(partnerId: string) {
    return (await this.bookings.findAll()).filter((b) => b.partnerId === partnerId);
  }

  async listAll(status?: BookingStatus) {
    const all = await this.bookings.findAll();
    return status ? all.filter((b) => b.status === status) : all;
  }

  /** Partners move their own bookings forward. `assigned` is only set by an admin. */
  async updateStatusAsPartner(partnerId: string, bookingId: string, next: BookingStatus) {
    const booking = await this.getOrThrow(bookingId);
    if (booking.partnerId !== partnerId) {
      // Same message as "not found" would leak less, but a clear 403 is easier to demo.
      throw new ForbiddenException('This booking is not assigned to you');
    }
    if (next === 'assigned' || next === 'requested') {
      throw new BadRequestException(`Partners cannot set status to "${next}"`);
    }
    this.assertTransition(booking.status, next);
    return (await this.bookings.update(bookingId, { status: next }))!;
  }

  async assignPartner(bookingId: string, partnerId: string) {
    const booking = await this.getOrThrow(bookingId);
    const partner = await this.users.findById(partnerId);
    if (!partner || partner.role !== 'partner') {
      throw new BadRequestException(`Unknown partner: ${partnerId}`);
    }
    if (booking.status !== 'requested' && booking.status !== 'assigned') {
      throw new ConflictException(
        `Cannot assign a booking that is ${BOOKING_STATUS_LABELS[booking.status].toLowerCase()}`,
      );
    }
    return (await this.bookings.update(bookingId, { partnerId, status: 'assigned' }))!;
  }

  private async getOrThrow(id: string) {
    const booking = await this.bookings.findById(id);
    if (!booking) throw new NotFoundException(`Booking not found: ${id}`);
    return booking;
  }

  private assertTransition(from: BookingStatus, to: BookingStatus) {
    if (!canTransition(from, to)) {
      throw new ConflictException(`Cannot change status from "${from}" to "${to}"`);
    }
  }
}
