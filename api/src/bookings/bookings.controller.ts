import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { BookingsService } from './bookings.service.js';

interface AuthenticatedRequest {
  user: {
    id: number;
    email: string;
    role: string;
  };
}

@Controller('bookings')
export class BookingsController {
  constructor(
    private readonly bookingsService: BookingsService,
  ) {}

  // Public space catalogue

  @Get('spaces')
  findAllSpaces() {
    return this.bookingsService.findAllSpaces();
  }

  @Get('spaces/:id')
  findSpaceById(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.bookingsService.findSpaceById(id);
  }

  // Authenticated patron operations

  @UseGuards(JwtAuthGuard)
  @Post()
  createBooking(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateBookingDto,
  ) {
    return this.bookingsService.createBooking(
      request.user.id,
      dto,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get('mine')
  findMyBookings(
    @Req() request: AuthenticatedRequest,
  ) {
    return this.bookingsService.findMyBookings(
      request.user.id,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/cancel')
  cancelMyBooking(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.bookingsService.cancelMyBooking(
      request.user.id,
      id,
    );
  }
}