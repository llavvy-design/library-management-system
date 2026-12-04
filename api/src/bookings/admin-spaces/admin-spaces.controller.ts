import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';

import { Role } from '../../generated/prisma/client.js';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard.js';
import { RolesGuard } from '../../auth/roles.guard.js';
import { Roles } from '../../auth/roles.decorator.js';

import { BookingsService } from '../bookings.service.js';
import { CreateSpaceDto } from '../spaces/dto/create-space.dto.js';
import { UpdateSpaceDto } from '../spaces/dto/update-space.dto.js';

@Controller('admin/spaces')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.LIBRARIAN)
export class AdminSpacesController {
  constructor(
    private readonly bookingsService: BookingsService,
  ) {}

  @Post()
  createSpace(@Body() dto: CreateSpaceDto) {
    return this.bookingsService.createSpace(dto);
  }

  @Get()
  findAllSpaces() {
    return this.bookingsService.findAllSpaces(true);
  }

  @Get(':id')
  findSpaceById(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.bookingsService.findSpaceById(id);
  }

  @Patch(':id')
  updateSpace(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateSpaceDto,
  ) {
    return this.bookingsService.updateSpace(id, dto);
  }
}