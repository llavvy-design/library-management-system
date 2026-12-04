import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { calculateFine } from './fine-calculator.js';

const LOAN_PERIOD_DAYS = 14;

function addCalendarDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Creates a borrowing request for the authenticated patron.
   * Book details are copied from the database to preserve a historical snapshot.
   */
  async create(userId: number, dto: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({
      where: { id: dto.bookId },
      select: {
        id: true,
        title: true,
        author: true,
      },
    });

    if (!book) {
      throw new NotFoundException(
        `Book with ID ${dto.bookId} was not found.`,
      );
    }

    return this.prisma.borrowRequest.create({
      data: {
        userId,
        bookId: book.id,
        bookTitle: book.title,
        bookAuthor: book.author,
      },
      include: {
        book: {
          select: {
            id: true,
            title: true,
            author: true,
            isbn: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  /**
   * Returns the authenticated patron's borrowing history.
   */
  async findMine(userId: number) {
    await this.refreshOverdueStatuses(userId);

    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: {
        book: {
          select: {
            id: true,
            title: true,
            author: true,
            isbn: true,
          },
        },
      },
      orderBy: {
        requestDate: 'desc',
      },
    });
  }

  /**
   * Returns all borrowing requests for librarian administration.
   */
  async findAll() {
    await this.refreshOverdueStatuses();

    return this.prisma.borrowRequest.findMany({
      include: {
        book: {
          select: {
            id: true,
            title: true,
            author: true,
            isbn: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        requestDate: 'desc',
      },
    });
  }

  /**
   * Applies a permitted status transition.
   * Inventory changes and the request status update happen in one transaction.
   */
  async updateStatus(id: number, newStatus: BorrowStatus) {
    return this.prisma.$transaction(async (tx) => {
      const request = await tx.borrowRequest.findUnique({
        where: { id },
      });

      if (!request) {
        throw new NotFoundException(
          `Borrowing request with ID ${id} was not found.`,
        );
      }

      const allowedTransitions: Record<BorrowStatus, BorrowStatus[]> = {
        [BorrowStatus.REQUESTED]: [
          BorrowStatus.APPROVED,
          BorrowStatus.CANCELLED,
        ],
        [BorrowStatus.APPROVED]: [
          BorrowStatus.BORROWED,
          BorrowStatus.CANCELLED,
        ],
        [BorrowStatus.BORROWED]: [
          BorrowStatus.RETURNED,
          BorrowStatus.OVERDUE,
        ],
        [BorrowStatus.OVERDUE]: [BorrowStatus.RETURNED],
        [BorrowStatus.RETURNED]: [],
        [BorrowStatus.CANCELLED]: [],
      };

      if (!allowedTransitions[request.status].includes(newStatus)) {
        throw new ConflictException(
          `Cannot change a borrowing request from ${request.status} to ${newStatus}.`,
        );
      }

      const now = new Date();

      if (newStatus === BorrowStatus.OVERDUE) {
        if (!request.dueDate || request.dueDate.getTime() >= now.getTime()) {
          throw new BadRequestException(
            'A borrowing request cannot be marked overdue before its due date.',
          );
        }
      }

      if (
        newStatus === BorrowStatus.RETURNED &&
        !request.dueDate
      ) {
        throw new BadRequestException(
          'This borrowing request has no due date and cannot be returned.',
        );
      }

      const where = {
        id,
        status: request.status,
      };

      let updateResult: { count: number };

      if (newStatus === BorrowStatus.BORROWED) {
        const dueDate = addCalendarDays(now, LOAN_PERIOD_DAYS);

        updateResult = await tx.borrowRequest.updateMany({
          where,
          data: {
            status: newStatus,
            borrowedAt: now,
            dueDate,
          },
        });
      } else if (newStatus === BorrowStatus.RETURNED) {
        const fineAmount = calculateFine(request.dueDate!, now);

        updateResult = await tx.borrowRequest.updateMany({
          where,
          data: {
            status: newStatus,
            returnDate: now,
            fineAmount,
          },
        });
      } else {
        updateResult = await tx.borrowRequest.updateMany({
          where,
          data: {
            status: newStatus,
          },
        });
      }

      // Conditional update prevents two concurrent operations from
      // successfully transitioning the same request.
      if (updateResult.count !== 1) {
        throw new ConflictException(
          'This borrowing request was modified by another operation. Please refresh and try again.',
        );
      }

      if (newStatus === BorrowStatus.APPROVED) {
        // Reserve one copy only if stock is still available.
        const reservation = await tx.book.updateMany({
          where: {
            id: request.bookId,
            availableCopies: {
              gt: 0,
            },
          },
          data: {
            availableCopies: {
              decrement: 1,
            },
          },
        });

        if (reservation.count !== 1) {
          throw new ConflictException(
            'No copies of this book are currently available.',
          );
        }
      }

      if (
        newStatus === BorrowStatus.CANCELLED &&
        request.status === BorrowStatus.APPROVED
      ) {
        // Release the copy previously reserved during approval.
        await tx.book.update({
          where: { id: request.bookId },
          data: {
            availableCopies: {
              increment: 1,
            },
          },
        });
      }

      if (newStatus === BorrowStatus.RETURNED) {
        // Returning the book makes its copy available again.
        await tx.book.update({
          where: { id: request.bookId },
          data: {
            availableCopies: {
              increment: 1,
            },
          },
        });
      }

      return tx.borrowRequest.findUnique({
        where: { id },
        include: {
          book: {
            select: {
              id: true,
              title: true,
              author: true,
              isbn: true,
            },
          },
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });
    });
  }

  private async refreshOverdueStatuses(userId?: number): Promise<void> {
    await this.prisma.borrowRequest.updateMany({
      where: {
        status: BorrowStatus.BORROWED,
        dueDate: {
          lt: new Date(),
        },
        ...(userId !== undefined ? { userId } : {}),
      },
      data: {
        status: BorrowStatus.OVERDUE,
      },
    });
  }
}