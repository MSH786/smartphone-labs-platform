import { Module } from '@nestjs/common';
import { AdminModule } from './admin/admin.module.js';
import { AuthModule } from './auth/auth.module.js';
import { BookingsModule } from './bookings/bookings.module.js';
import { HealthController } from './health/health.controller.js';
import { ServicesModule } from './services/services.module.js';
import { UsersModule } from './users/users.module.js';

/** Modular monolith: one deployable, clear module boundaries. */
@Module({
  imports: [UsersModule, AuthModule, ServicesModule, BookingsModule, AdminModule],
  controllers: [HealthController],
})
export class AppModule {}
