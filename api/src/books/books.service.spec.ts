
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BooksService } from './books.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('BooksService', () => {
  let service: BooksService;

  let prisma: {
    book: {
      create: ReturnType<typeof vi.fn>;
      findMany: ReturnType<typeof vi.fn>;
      count: ReturnType<typeof vi.fn>;
      findUnique: ReturnType<typeof vi.fn>;
      update: ReturnType<typeof vi.fn>;
      delete: ReturnType<typeof vi.fn>;
    };
    $transaction: ReturnType<typeof vi.fn>;
  };

  const existingBook = {
    id: 1,
    title: 'Introduction to Algorithms',
    author: 'Thomas H. Cormen',
    isbn: '9780262046305',
    totalCopies: 10,
    availableCopies: 6,
    genreId: 1,
  };

  beforeEach(() => {
    prisma = {
      book: {
        create: vi.fn(),
        findMany: vi.fn(),
        count: vi.fn(),
        findUnique: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
      },
      $transaction: vi.fn(),
    };

    prisma.$transaction.mockImplementation(
      async (callback: (tx: typeof prisma) => Promise<unknown>) =>
        callback(prisma),
    );

    service = new BooksService(prisma as unknown as PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should preserve outstanding copies when total copies increase', async () => {
    prisma.book.findUnique.mockResolvedValue(existingBook);

    prisma.book.update.mockImplementation(async (args) => ({
      ...existingBook,
      ...args.data,
    }));

    await service.update(1, { totalCopies: 12 });

    expect(prisma.book.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 1 },
        data: expect.objectContaining({
          totalCopies: 12,
          availableCopies: 8,
        }),
      }),
    );
  });

  it('should preserve outstanding copies when total copies decrease safely', async () => {
    prisma.book.findUnique.mockResolvedValue(existingBook);

    prisma.book.update.mockImplementation(async (args) => ({
      ...existingBook,
      ...args.data,
    }));

    await service.update(1, { totalCopies: 8 });

    expect(prisma.book.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 1 },
        data: expect.objectContaining({
          totalCopies: 8,
          availableCopies: 4,
        }),
      }),
    );
  });

  it('should reject a total below the number of outstanding copies', async () => {
    prisma.book.findUnique.mockResolvedValue(existingBook);

    await expect(
      service.update(1, { totalCopies: 3 }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(prisma.book.update).not.toHaveBeenCalled();
  });

  it('should not change inventory when updating book details only', async () => {
    prisma.book.findUnique.mockResolvedValue(existingBook);

    prisma.book.update.mockImplementation(async (args) => ({
      ...existingBook,
      ...args.data,
    }));

    await service.update(1, { title: 'Advanced Algorithms' });

    expect(prisma.book.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 1 },
        data: {
          title: 'Advanced Algorithms',
        },
      }),
    );

    const updateCall = prisma.book.update.mock.calls[0][0];

    expect(updateCall.data).not.toHaveProperty('totalCopies');
    expect(updateCall.data).not.toHaveProperty('availableCopies');
  });

  it('should reject updates for a book that does not exist', async () => {
    prisma.book.findUnique.mockResolvedValue(null);

    await expect(
      service.update(999, { title: 'Unknown Book' }),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(prisma.book.update).not.toHaveBeenCalled();
  });
});
