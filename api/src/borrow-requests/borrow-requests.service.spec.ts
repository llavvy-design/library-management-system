
import {
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { BorrowStatus } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { BorrowRequestsService } from './borrow-requests.service.js';

const transactionMock = {
  borrowRequest: {
    findUnique: vi.fn(),
    updateMany: vi.fn(),
  },
  book: {
    updateMany: vi.fn(),
    update: vi.fn(),
  },
};

const prismaMock = {
  book: {
    findUnique: vi.fn(),
  },
  borrowRequest: {
    create: vi.fn(),
    findMany: vi.fn(),
    updateMany: vi.fn(),
  },
  $transaction: vi.fn(
    async (
      callback: (tx: typeof transactionMock) => Promise<unknown>,
    ) => callback(transactionMock),
  ),
};

describe('BorrowRequestsService', () => {
  let service: BorrowRequestsService;

  beforeEach(() => {
    vi.resetAllMocks();
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-13T10:00:00.000Z'));

    prismaMock.$transaction.mockImplementation(
      async (callback) => callback(transactionMock),
    );

    service = new BorrowRequestsService(
      prismaMock as unknown as PrismaService,
    );
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('create', () => {
    it('creates a request using book details from the database', async () => {
      const book = {
        id: 3,
        title: 'Clean Code',
        author: 'Robert C. Martin',
      };

      const createdRequest = {
        id: 11,
        userId: 7,
        bookId: 3,
        bookTitle: book.title,
        bookAuthor: book.author,
        status: BorrowStatus.REQUESTED,
      };

      prismaMock.book.findUnique.mockResolvedValue(book);
      prismaMock.borrowRequest.create.mockResolvedValue(createdRequest);

      const result = await service.create(7, { bookId: 3 });

      expect(prismaMock.borrowRequest.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: {
            userId: 7,
            bookId: 3,
            bookTitle: 'Clean Code',
            bookAuthor: 'Robert C. Martin',
          },
        }),
      );

      expect(result).toEqual(createdRequest);
    });

    it('rejects a request for a book that does not exist', async () => {
      prismaMock.book.findUnique.mockResolvedValue(null);

      await expect(
        service.create(7, { bookId: 999 }),
      ).rejects.toThrow(NotFoundException);

      expect(prismaMock.borrowRequest.create).not.toHaveBeenCalled();
    });
  });

  describe('updateStatus', () => {
    it('reserves exactly one available copy when a request is approved', async () => {
      const request = {
        id: 11,
        userId: 7,
        bookId: 3,
        status: BorrowStatus.REQUESTED,
        dueDate: null,
      };

      const updatedRequest = {
        ...request,
        status: BorrowStatus.APPROVED,
      };

      transactionMock.borrowRequest.findUnique
        .mockResolvedValueOnce(request)
        .mockResolvedValueOnce(updatedRequest);

      transactionMock.borrowRequest.updateMany.mockResolvedValue({
        count: 1,
      });

      transactionMock.book.updateMany.mockResolvedValue({
        count: 1,
      });

      const result = await service.updateStatus(
        11,
        BorrowStatus.APPROVED,
      );

      expect(transactionMock.book.updateMany).toHaveBeenCalledWith({
        where: {
          id: 3,
          availableCopies: { gt: 0 },
        },
        data: {
          availableCopies: { decrement: 1 },
        },
      });

      expect(result).toEqual(updatedRequest);
    });

    it('rejects approval when no copies are available', async () => {
      const request = {
        id: 11,
        userId: 7,
        bookId: 3,
        status: BorrowStatus.REQUESTED,
        dueDate: null,
      };

      transactionMock.borrowRequest.findUnique.mockResolvedValue(request);

      transactionMock.borrowRequest.updateMany.mockResolvedValue({
        count: 1,
      });

      transactionMock.book.updateMany.mockResolvedValue({
        count: 0,
      });

      await expect(
        service.updateStatus(11, BorrowStatus.APPROVED),
      ).rejects.toThrow(ConflictException);
    });

    it('starts a 14-day lending period when a book is issued', async () => {
      const request = {
        id: 11,
        userId: 7,
        bookId: 3,
        status: BorrowStatus.APPROVED,
        dueDate: null,
      };

      transactionMock.borrowRequest.findUnique
        .mockResolvedValueOnce(request)
        .mockResolvedValueOnce({
          ...request,
          status: BorrowStatus.BORROWED,
        });

      transactionMock.borrowRequest.updateMany.mockResolvedValue({
        count: 1,
      });

      await service.updateStatus(11, BorrowStatus.BORROWED);

      expect(
        transactionMock.borrowRequest.updateMany,
      ).toHaveBeenCalledWith({
        where: {
          id: 11,
          status: BorrowStatus.APPROVED,
        },
        data: {
          status: BorrowStatus.BORROWED,
          borrowedAt: new Date('2026-01-13T10:00:00.000Z'),
          dueDate: new Date('2026-01-27T10:00:00.000Z'),
        },
      });

      expect(transactionMock.book.update).not.toHaveBeenCalled();
    });

    it('releases a reserved copy when an approved request is cancelled', async () => {
      const request = {
        id: 11,
        userId: 7,
        bookId: 3,
        status: BorrowStatus.APPROVED,
        dueDate: null,
      };

      transactionMock.borrowRequest.findUnique
        .mockResolvedValueOnce(request)
        .mockResolvedValueOnce({
          ...request,
          status: BorrowStatus.CANCELLED,
        });

      transactionMock.borrowRequest.updateMany.mockResolvedValue({
        count: 1,
      });

      await service.updateStatus(11, BorrowStatus.CANCELLED);

      expect(transactionMock.book.update).toHaveBeenCalledWith({
        where: { id: 3 },
        data: {
          availableCopies: { increment: 1 },
        },
      });
    });

    it('restores stock and calculates the fine when a book is returned late', async () => {
      const request = {
        id: 11,
        userId: 7,
        bookId: 3,
        status: BorrowStatus.BORROWED,
        dueDate: new Date('2026-01-10T10:00:00.000Z'),
      };

      transactionMock.borrowRequest.findUnique
        .mockResolvedValueOnce(request)
        .mockResolvedValueOnce({
          ...request,
          status: BorrowStatus.RETURNED,
        });

      transactionMock.borrowRequest.updateMany.mockResolvedValue({
        count: 1,
      });

      await service.updateStatus(11, BorrowStatus.RETURNED);

      expect(
        transactionMock.borrowRequest.updateMany,
      ).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            id: 11,
            status: BorrowStatus.BORROWED,
          },
          data: expect.objectContaining({
            status: BorrowStatus.RETURNED,
            returnDate: new Date('2026-01-13T10:00:00.000Z'),
            fineAmount: 30,
          }),
        }),
      );

      expect(transactionMock.book.update).toHaveBeenCalledWith({
        where: { id: 3 },
        data: {
          availableCopies: { increment: 1 },
        },
      });
    });

    it('rejects an invalid status transition', async () => {
      const request = {
        id: 11,
        userId: 7,
        bookId: 3,
        status: BorrowStatus.REQUESTED,
        dueDate: null,
      };

      transactionMock.borrowRequest.findUnique.mockResolvedValue(request);

      await expect(
        service.updateStatus(11, BorrowStatus.RETURNED),
      ).rejects.toThrow(ConflictException);

      expect(
        transactionMock.borrowRequest.updateMany,
      ).not.toHaveBeenCalled();
    });
  });
});
