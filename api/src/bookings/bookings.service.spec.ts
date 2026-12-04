
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { BookingStatus } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { BookingsService } from './bookings.service.js';

describe('BookingsService', () => {
  let service: BookingsService;
  let prisma: any;

  const space = {
    id: 1,
    name: 'Study Room A',
    capacity: 6,
    isActive: true,
  };

  const validBooking = {
    spaceId: 1,
    date: '2099-05-20',
    startTime: '10:00',
    endTime: '12:00',
  };

  beforeEach(() => {
    prisma = {
      space: {
        create: vi.fn(),
        findUnique: vi.fn(),
        findMany: vi.fn(),
        update: vi.fn(),
      },
      booking: {
        findFirst: vi.fn(),
        findUnique: vi.fn(),
        findMany: vi.fn(),
        create: vi.fn(),
        updateMany: vi.fn(),
      },
      $queryRaw: vi.fn(),
      $transaction: vi.fn(),
    };

    prisma.$transaction.mockImplementation(
      async (callback: (tx: any) => Promise<unknown>) =>
        callback(prisma),
    );

    service = new BookingsService(
      prisma as unknown as PrismaService,
    );
  });

  describe('createBooking', () => {
    it('should create a booking when the space is available', async () => {
      prisma.space.findUnique.mockResolvedValue(space);
      prisma.booking.findFirst.mockResolvedValue(null);
      prisma.booking.create.mockResolvedValue({
        id: 1,
        ...validBooking,
        userId: 5,
        status: BookingStatus.CONFIRMED,
      });

      const result = await service.createBooking(5, validBooking);

      expect(prisma.$transaction).toHaveBeenCalled();
      expect(prisma.$queryRaw).toHaveBeenCalled();
      expect(prisma.booking.findFirst).toHaveBeenCalled();

      expect(prisma.booking.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            userId: 5,
            spaceId: 1,
            status: BookingStatus.CONFIRMED,
          }),
        }),
      );

      expect(result).toBeDefined();
    });

    it('should reject a booking when the time slot overlaps', async () => {
      prisma.space.findUnique.mockResolvedValue(space);
      prisma.booking.findFirst.mockResolvedValue({
        id: 10,
      });

      await expect(
        service.createBooking(5, validBooking),
      ).rejects.toBeInstanceOf(ConflictException);

      expect(prisma.booking.create).not.toHaveBeenCalled();
    });

    it('should reject bookings for inactive spaces', async () => {
      prisma.space.findUnique.mockResolvedValue({
        ...space,
        isActive: false,
      });

      await expect(
        service.createBooking(5, validBooking),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(prisma.booking.create).not.toHaveBeenCalled();
    });

    it('should reject bookings for nonexistent spaces', async () => {
      prisma.space.findUnique.mockResolvedValue(null);

      await expect(
        service.createBooking(5, validBooking),
      ).rejects.toBeInstanceOf(NotFoundException);

      expect(prisma.booking.create).not.toHaveBeenCalled();
    });

    it('should reject a booking when the end time is not later than the start time', async () => {
      await expect(
        service.createBooking(5, {
          ...validBooking,
          startTime: '12:00',
          endTime: '10:00',
        }),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('should reject bookings with a past date', async () => {
      await expect(
        service.createBooking(5, {
          ...validBooking,
          date: '2020-01-01',
        }),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('should allow back-to-back bookings', async () => {
      prisma.space.findUnique.mockResolvedValue(space);
      prisma.booking.findFirst.mockResolvedValue(null);
      prisma.booking.create.mockResolvedValue({
        id: 2,
        userId: 6,
        status: BookingStatus.CONFIRMED,
      });

      await service.createBooking(6, {
        ...validBooking,
        startTime: '12:00',
        endTime: '14:00',
      });

      expect(prisma.booking.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            status: BookingStatus.CONFIRMED,
            startTime: {
              lt: new Date('1970-01-01T14:00:00.000Z'),
            },
            endTime: {
              gt: new Date('1970-01-01T12:00:00.000Z'),
            },
          }),
        }),
      );

      expect(prisma.booking.create).toHaveBeenCalled();
    });

    it('should ignore cancelled bookings when checking availability', async () => {
      prisma.space.findUnique.mockResolvedValue(space);
      prisma.booking.findFirst.mockResolvedValue(null);
      prisma.booking.create.mockResolvedValue({
        id: 3,
        userId: 7,
        status: BookingStatus.CONFIRMED,
      });

      await service.createBooking(7, validBooking);

      expect(prisma.booking.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            status: BookingStatus.CONFIRMED,
          }),
        }),
      );

      expect(prisma.booking.create).toHaveBeenCalled();
    });
  });

  describe('findMyBookings', () => {
    it('should return only the authenticated patron bookings', async () => {
      prisma.booking.findMany.mockResolvedValue([]);

      await service.findMyBookings(5);

      expect(prisma.booking.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId: 5 },
        }),
      );
    });
  });

  describe('cancelMyBooking', () => {
    const confirmedBooking = {
      id: 10,
      userId: 5,
      spaceId: 1,
      date: new Date('2099-05-20T00:00:00.000Z'),
      startTime: new Date('1970-01-01T10:00:00.000Z'),
      endTime: new Date('1970-01-01T12:00:00.000Z'),
      status: BookingStatus.CONFIRMED,
      space,
    };

    it('should allow a patron to cancel their own future booking', async () => {
      prisma.booking.findFirst.mockResolvedValue(confirmedBooking);
      prisma.booking.updateMany.mockResolvedValue({ count: 1 });
      prisma.booking.findUnique.mockResolvedValue({
        ...confirmedBooking,
        status: BookingStatus.CANCELLED,
      });

      const result = await service.cancelMyBooking(5, 10);

      expect(prisma.booking.updateMany).toHaveBeenCalledWith({
        where: {
          id: 10,
          userId: 5,
          status: BookingStatus.CONFIRMED,
        },
        data: {
          status: BookingStatus.CANCELLED,
        },
      });

      expect(result?.status).toBe(BookingStatus.CANCELLED);
    });

    it('should reject cancellation when the booking belongs to another patron', async () => {
      prisma.booking.findFirst.mockResolvedValue(null);

      await expect(
        service.cancelMyBooking(99, 10),
      ).rejects.toBeInstanceOf(NotFoundException);

      expect(prisma.booking.updateMany).not.toHaveBeenCalled();
    });

    it('should reject cancellation of an already cancelled booking', async () => {
      prisma.booking.findFirst.mockResolvedValue({
        ...confirmedBooking,
        status: BookingStatus.CANCELLED,
      });

      await expect(
        service.cancelMyBooking(5, 10),
      ).rejects.toBeInstanceOf(ConflictException);

      expect(prisma.booking.updateMany).not.toHaveBeenCalled();
    });

    it('should reject cancellation after the booking has started', async () => {
      prisma.booking.findFirst.mockResolvedValue({
        ...confirmedBooking,
        date: new Date('2020-01-01T00:00:00.000Z'),
      });

      await expect(
        service.cancelMyBooking(5, 10),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(prisma.booking.updateMany).not.toHaveBeenCalled();
    });
  });

  describe('updateBookingStatus', () => {
    it('should reject completing a booking before its scheduled end time', async () => {
      prisma.booking.findUnique.mockResolvedValue({
        id: 10,
        status: BookingStatus.CONFIRMED,
        date: new Date('2099-05-20T00:00:00.000Z'),
        endTime: new Date('1970-01-01T12:00:00.000Z'),
      });

      await expect(
        service.updateBookingStatus(
          10,
          BookingStatus.COMPLETED,
        ),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(prisma.booking.updateMany).not.toHaveBeenCalled();
    });
  });

  describe('createSpace', () => {
    const newSpace = {
      name: 'Discussion Room B',
      description: 'A quiet discussion room',
      capacity: 8,
    };

    it('should create a new space successfully', async () => {
      prisma.space.create.mockResolvedValue({
        id: 2,
        ...newSpace,
        isActive: true,
      });

      const result = await service.createSpace(newSpace);

      expect(prisma.space.create).toHaveBeenCalledWith({
        data: newSpace,
      });

      expect(result.name).toBe(newSpace.name);
    });

    it('should reject duplicate space names', async () => {
      prisma.space.create.mockRejectedValue({
        code: 'P2002',
      });

      await expect(
        service.createSpace(newSpace),
      ).rejects.toBeInstanceOf(ConflictException);
    });
  });

  describe('updateSpace', () => {
    it('should update an existing space', async () => {
      prisma.space.update.mockResolvedValue({
        ...space,
        capacity: 10,
      });

      const result = await service.updateSpace(1, {
        capacity: 10,
      });

      expect(prisma.space.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { capacity: 10 },
      });

      expect(result.capacity).toBe(10);
    });

    it('should reject updating a nonexistent space', async () => {
      prisma.space.update.mockRejectedValue({
        code: 'P2025',
      });

      await expect(
        service.updateSpace(999, { capacity: 10 }),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });
});
