import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import {
  AdminAssignBookingRequestSchema,
  AdminListBookingsQuerySchema,
  UpsertServiceRequestSchema,
  type AdminAssignBookingRequest,
  type AdminListBookingsQuery,
  type Booking,
  type Service,
  type UpsertServiceRequest,
  type User,
} from '@spl/contracts';
import { Access, ADMIN_ACCESS } from '../auth/auth.decorators.js';
import { BookingsService } from '../bookings/bookings.service.js';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import { ServicesRepository } from '../services/services.repository.js';
import { UsersRepository } from '../users/users.repository.js';

/** Every route here needs role=admin AND the admin-portal app scope. */
@Controller('admin')
@Access(ADMIN_ACCESS)
export class AdminController {
  constructor(
    private readonly bookings: BookingsService,
    private readonly services: ServicesRepository,
    private readonly users: UsersRepository,
  ) {}

  @Get('bookings')
  listBookings(
    @Query(new ZodValidationPipe(AdminListBookingsQuerySchema)) query: AdminListBookingsQuery,
  ): Promise<Booking[]> {
    return this.bookings.listAll(query.status);
  }

  @Patch('bookings/:id/assign')
  assign(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(AdminAssignBookingRequestSchema)) body: AdminAssignBookingRequest,
  ): Promise<Booking> {
    return this.bookings.assignPartner(id, body.partnerId);
  }

  @Get('partners')
  listPartners(): Promise<User[]> {
    return this.users.findByRole('partner');
  }

  @Get('services')
  listServices(): Promise<Service[]> {
    return this.services.findAll();
  }

  @Post('services')
  createService(
    @Body(new ZodValidationPipe(UpsertServiceRequestSchema)) body: UpsertServiceRequest,
  ): Promise<Service> {
    return this.services.create(body);
  }

  @Put('services/:id')
  async updateService(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(UpsertServiceRequestSchema)) body: UpsertServiceRequest,
  ): Promise<Service> {
    const updated = await this.services.update(id, body);
    if (!updated) throw new NotFoundException(`Service not found: ${id}`);
    return updated;
  }
}
