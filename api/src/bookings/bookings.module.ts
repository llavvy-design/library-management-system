import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { BookingsService } from './bookings.service.js';
import { BookingsController } from './bookings.controller.js';
import { AdminSpacesController } from './admin-spaces/admin-spaces.controller.js';
import { AdminBookingsController } from './admin-bookings/admin-bookings.controller.js';

@Module({
  imports: [PrismaModule, AuthModule],
  providers: [BookingsService],
  controllers: [BookingsController, AdminSpacesController, AdminBookingsController],
  exports: [BookingsService],
})
export class BookingsModule {}