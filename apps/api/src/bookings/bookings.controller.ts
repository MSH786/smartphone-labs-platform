import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import {
  CreateBookingRequestSchema,
  UpdateBookingStatusRequestSchema,
  type Booking,
  type CreateBookingRequest,
  type TokenClaims,
  type UpdateBookingStatusRequest,
} from '@spl/contracts';
import { Access, CurrentUser, CUSTOMER_ACCESS, PARTNER_ACCESS } from '../auth/auth.decorators.js';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import { BookingsService } from './bookings.service.js';

@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookings: BookingsService) {}

  @Post()
  @Access(CUSTOMER_ACCESS)
  create(
    @CurrentUser() user: TokenClaims,
    @Body(new ZodValidationPipe(CreateBookingRequestSchema)) body: CreateBookingRequest,
  ): Promise<Booking> {
    return this.bookings.create(user.sub, body);
  }

  /** Customers only ever see their own bookings. */
  @Get('mine')
  @Access(CUSTOMER_ACCESS)
  mine(@CurrentUser() user: TokenClaims): Promise<Booking[]> {
    return this.bookings.listForCustomer(user.sub);
  }

  /** Partners only ever see bookings assigned to them. */
  @Get('assigned')
  @Access(PARTNER_ACCESS)
  assigned(@CurrentUser() user: TokenClaims): Promise<Booking[]> {
    return this.bookings.listForPartner(user.sub);
  }

  @Patch(':id/status')
  @Access(PARTNER_ACCESS)
  updateStatus(
    @CurrentUser() user: TokenClaims,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(UpdateBookingStatusRequestSchema)) body: UpdateBookingStatusRequest,
  ): Promise<Booking> {
    return this.bookings.updateStatusAsPartner(user.sub, id, body.status);
  }
}
