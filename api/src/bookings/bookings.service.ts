import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { CreateSpaceDto } from './spaces/dto/create-space.dto.js';
import { UpdateSpaceDto } from './spaces/dto/update-space.dto.js';

function hasPrismaErrorCode(error: unknown, code: string): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === code
  );
}

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Converts a YYYY-MM-DD value into a UTC Date representing
   * the database's date-only value.
   */
  private toDatabaseDate(dateValue: string): Date {
    const date = new Date(`${dateValue}T00:00:00.000Z`);

    if (
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== dateValue
    ) {
      throw new BadRequestException('The booking date is invalid.');
    }

    return date;
  }

  /**
   * Prisma represents PostgreSQL TIME values as JavaScript Dates.
   * We use a fixed UTC date so that only the time component matters.
   */
  private toDatabaseTime(timeValue: string): Date {
    const time = new Date(`1970-01-01T${timeValue}:00.000Z`);

    if (Number.isNaN(time.getTime())) {
      throw new BadRequestException('The booking time is invalid.');
    }

    return time;
  }

  /**
   * Produces the current date and time in Nairobi.
   * Booking dates and times are interpreted using Africa/Nairobi.
   */
  private getNairobiLocalMinute(now = new Date()): string {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Nairobi',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(now);

    const value = (type: string) =>
      parts.find((part) => part.type === type)?.value ?? '';

    return `${value('year')}-${value('month')}-${value('day')}T${value('hour')}:${value('minute')}`;
  }

  private getDatabaseDateString(date: Date): string {
    return date.toISOString().slice(0, 10);
  }

  private getDatabaseTimeString(time: Date): string {
    const hours = String(time.getUTCHours()).padStart(2, '0');
    const minutes = String(time.getUTCMinutes()).padStart(2, '0');

    return `${hours}:${minutes}`;
  }

  async createSpace(createSpaceDto: CreateSpaceDto) {
    try {
      return await this.prisma.space.create({
        data: createSpaceDto,
      });
    } catch (error) {
      if (hasPrismaErrorCode(error, 'P2002')) {
        throw new ConflictException(
          'A space with this name already exists.',
        );
      }

      throw error;
    }
  }

  async findAllSpaces(includeInactive = false) {
    return this.prisma.space.findMany({
      where: includeInactive ? {} : { isActive: true },
      orderBy: {
        name: 'asc',
      },
    });
  }

  async findSpaceById(id: number) {
    const space = await this.prisma.space.findUnique({
      where: { id },
    });

    if (!space) {
      throw new NotFoundException(
        `Space with ID ${id} was not found.`,
      );
    }

    return space;
  }

  async updateSpace(id: number, updateSpaceDto: UpdateSpaceDto) {
    if (Object.keys(updateSpaceDto).length === 0) {
      throw new BadRequestException(
        'Provide at least one field to update.',
      );
    }

    try {
      return await this.prisma.space.update({
        where: { id },
        data: updateSpaceDto,
      });
    } catch (error) {
      if (hasPrismaErrorCode(error, 'P2002')) {
        throw new ConflictException(
          'A space with this name already exists.',
        );
      }

      if (hasPrismaErrorCode(error, 'P2025')) {
        throw new NotFoundException(
          `Space with ID ${id} was not found.`,
        );
      }

      throw error;
    }
  }

  async createBooking(userId: number, createBookingDto: CreateBookingDto) {
    const { spaceId, date, startTime, endTime } = createBookingDto;

    if (startTime >= endTime) {
      throw new BadRequestException(
        'The end time must be later than the start time.',
      );
    }

    const requestedStart = `${date}T${startTime}`;
    const currentNairobiTime = this.getNairobiLocalMinute();

    if (requestedStart <= currentNairobiTime) {
      throw new BadRequestException(
        'Bookings must start in the future.',
      );
    }

    const databaseDate = this.toDatabaseDate(date);
    const databaseStartTime = this.toDatabaseTime(startTime);
    const databaseEndTime = this.toDatabaseTime(endTime);

    return this.prisma.$transaction(
  async (tx) => {
    await tx.$queryRaw`
      SELECT pg_advisory_xact_lock(82137, ${spaceId}) IS NULL AS acquired
    `;

    const space = await tx.space.findUnique({
      where: { id: spaceId },
    });

    if (!space) {
      throw new NotFoundException(
        `Space with ID ${spaceId} was not found.`,
      );
    }

    if (!space.isActive) {
      throw new BadRequestException(
        'This space is currently inactive and cannot be booked.',
      );
    }

    const conflictingBooking = await tx.booking.findFirst({
      where: {
        spaceId,
        date: databaseDate,
        status: BookingStatus.CONFIRMED,
        startTime: {
          lt: databaseEndTime,
        },
        endTime: {
          gt: databaseStartTime,
        },
      },
      select: {
        id: true,
      },
    });

    if (conflictingBooking) {
      throw new ConflictException(
        'This space is already booked for the selected time period.',
      );
    }

    return tx.booking.create({
      data: {
        userId,
        spaceId,
        date: databaseDate,
        startTime: databaseStartTime,
        endTime: databaseEndTime,
        status: BookingStatus.CONFIRMED,
      },
      include: {
        space: true,
      },
    });
  },
  {
    maxWait: 10000,
    timeout: 20000,
  },
    );
  }

  async findMyBookings(userId: number) {
    return this.prisma.booking.findMany({
      where: {
        userId,
      },
      include: {
        space: true,
      },
      orderBy: [
        {
          date: 'desc',
        },
        {
          startTime: 'desc',
        },
      ],
    });
  }

  async cancelMyBooking(userId: number, bookingId: number) {
    const booking = await this.prisma.booking.findFirst({
      where: {
        id: bookingId,
        userId,
      },
      include: {
        space: true,
      },
    });

    if (!booking) {
      throw new NotFoundException(
        `Booking with ID ${bookingId} was not found.`,
      );
    }

    if (booking.status !== BookingStatus.CONFIRMED) {
      throw new ConflictException(
        'Only confirmed bookings can be cancelled.',
      );
    }

    const bookingStart =
      `${this.getDatabaseDateString(booking.date)}T` +
      this.getDatabaseTimeString(booking.startTime);

    if (bookingStart <= this.getNairobiLocalMinute()) {
      throw new BadRequestException(
        'A booking cannot be cancelled after its start time.',
      );
    }

    const result = await this.prisma.booking.updateMany({
      where: {
        id: bookingId,
        userId,
        status: BookingStatus.CONFIRMED,
      },
      data: {
        status: BookingStatus.CANCELLED,
      },
    });

    if (result.count !== 1) {
      throw new ConflictException(
        'This booking has already been changed.',
      );
    }

    return this.prisma.booking.findUnique({
      where: {
        id: bookingId,
      },
      include: {
        space: true,
      },
    });
  }

  async findAllBookings() {
    return this.prisma.booking.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        space: true,
      },
      orderBy: [
        {
          date: 'desc',
        },
        {
          startTime: 'asc',
        },
      ],
    });
  }

  async updateBookingStatus(
    bookingId: number,
    newStatus: BookingStatus,
  ) {
    const booking = await this.prisma.booking.findUnique({
      where: {
        id: bookingId,
      },
    });

    if (!booking) {
      throw new NotFoundException(
        `Booking with ID ${bookingId} was not found.`,
      );
    }

    if (booking.status !== BookingStatus.CONFIRMED) {
      throw new ConflictException(
        'Only confirmed bookings can have their status changed.',
      );
    }

    if (
      newStatus !== BookingStatus.CANCELLED &&
      newStatus !== BookingStatus.COMPLETED
    ) {
      throw new BadRequestException(
        'The requested booking status transition is not allowed.',
      );
    }

    if (newStatus === BookingStatus.COMPLETED) {
      const bookingEnd =
        `${this.getDatabaseDateString(booking.date)}T` +
        this.getDatabaseTimeString(booking.endTime);

      if (bookingEnd > this.getNairobiLocalMinute()) {
        throw new BadRequestException(
          'A booking cannot be marked completed before its scheduled end time.',
        );
      }
    }

    const result = await this.prisma.booking.updateMany({
      where: {
        id: bookingId,
        status: BookingStatus.CONFIRMED,
      },
      data: {
        status: newStatus,
      },
    });

    if (result.count !== 1) {
      throw new ConflictException(
        'This booking has already been changed.',
      );
    }

    return this.prisma.booking.findUnique({
      where: {
        id: bookingId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        space: true,
      },
    });
  }
}