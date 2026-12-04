import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { BorrowRequestsService } from './borrow-requests.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

interface AuthenticatedRequest {
  user: {
    id: number;
    email: string;
    role: string;
  };
}

@Controller('borrow-requests')
@UseGuards(JwtAuthGuard)
export class BorrowRequestsController {
  constructor(
    private readonly borrowRequestsService: BorrowRequestsService,
  ) {}

  @Post()
  create(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateBorrowRequestDto,
  ) {
    return this.borrowRequestsService.create(
      request.user.id,
      dto,
    );
  }

  @Get('mine')
  findMine(@Req() request: AuthenticatedRequest) {
    return this.borrowRequestsService.findMine(request.user.id);
  }
}