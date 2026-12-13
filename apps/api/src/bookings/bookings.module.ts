import { Module } from '@nestjs/common';
import { ServicesModule } from '../services/services.module.js';
import { UsersModule } from '../users/users.module.js';
import { BookingsController } from './bookings.controller.js';
import { BookingsRepository, InMemoryBookingsRepository } from './bookings.repository.js';
import { BookingsService } from './bookings.service.js';

@Module({
  imports: [ServicesModule, UsersModule],
  controllers: [BookingsController],
  providers: [
    BookingsService,
    { provide: BookingsRepository, useClass: InMemoryBookingsRepository },
  ],
  exports: [BookingsService],
})
export class BookingsModule {}
