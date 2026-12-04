
import { IsEnum } from 'class-validator';
import { BorrowStatus } from '../../generated/prisma/client.js';

export class UpdateBorrowRequestStatusDto {
  @IsEnum(BorrowStatus)
  status: BorrowStatus;
}
