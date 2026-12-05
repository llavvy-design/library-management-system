
import {
  ConflictException,
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';

function hasPrismaErrorCode(error: unknown, code: string): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === code
  );
}

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createBookDto: CreateBookDto) {
    try {
      return await this.prisma.book.create({
        data: {
          title: createBookDto.title,
          author: createBookDto.author,
          isbn: createBookDto.isbn,
          totalCopies: createBookDto.totalCopies,
          genreId: createBookDto.genreId,
          availableCopies: createBookDto.totalCopies,
        },
        include: {
          genre: true,
        },
      });
    } catch (error) {
      if (hasPrismaErrorCode(error, 'P2002')) {
        throw new ConflictException('A book with this ISBN already exists.');
      }

      if (hasPrismaErrorCode(error, 'P2003')) {
        throw new ConflictException('The specified genre does not exist.');
      }

      throw error;
    }
  }

  async findAll(
    genreId?: number,
    search?: string,
    page = 1,
    limit = 10,
  ) {
    const where = {
      ...(genreId !== undefined ? { genreId } : {}),
      ...(search
        ? {
            OR: [
              {
                title: {
                  contains: search,
                  mode: 'insensitive' as const,
                },
              },
              {
                author: {
                  contains: search,
                  mode: 'insensitive' as const,
                },
              },
            ],
          }
        : {}),
    };

    const skip = (page - 1) * limit;

    const [books, total] = await Promise.all([
      this.prisma.book.findMany({
        where,
        skip,
        take: limit,
        include: {
          genre: true,
        },
        orderBy: {
          title: 'asc',
        },
      }),
      this.prisma.book.count({ where }),
    ]);

    return {
      data: books,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: {
        genre: true,
      },
    });

    if (!book) {
      throw new NotFoundException(`Book with ID ${id} was not found.`);
    }

    return book;
  }

  async update(id: number, updateBookDto: UpdateBookDto) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const existingBook = await tx.book.findUnique({
          where: { id },
        });

        if (!existingBook) {
          throw new NotFoundException(
            `Book with ID ${id} was not found.`,
          );
        }

        const updateData: {
          title?: string;
          author?: string;
          isbn?: string;
          genreId?: number;
          totalCopies?: number;
          availableCopies?: number;
        } = {
          ...(updateBookDto.title !== undefined
            ? { title: updateBookDto.title }
            : {}),
          ...(updateBookDto.author !== undefined
            ? { author: updateBookDto.author }
            : {}),
          ...(updateBookDto.isbn !== undefined
            ? { isbn: updateBookDto.isbn }
            : {}),
          ...(updateBookDto.genreId !== undefined
            ? { genreId: updateBookDto.genreId }
            : {}),
        };

        if (updateBookDto.totalCopies !== undefined) {
          const outstandingCopies =
            existingBook.totalCopies - existingBook.availableCopies;

          if (updateBookDto.totalCopies < outstandingCopies) {
            throw new BadRequestException(
              `Total copies cannot be reduced below ${outstandingCopies}, because those copies are currently reserved or borrowed.`,
            );
          }

          updateData.totalCopies = updateBookDto.totalCopies;
          updateData.availableCopies =
            updateBookDto.totalCopies - outstandingCopies;
        }

        return tx.book.update({
          where: { id },
          data: updateData,
          include: {
            genre: true,
          },
        });
      });
    } catch (error) {
      if (hasPrismaErrorCode(error, 'P2002')) {
        throw new ConflictException('A book with this ISBN already exists.');
      }

      if (hasPrismaErrorCode(error, 'P2003')) {
        throw new ConflictException('The specified genre does not exist.');
      }

      throw error;
    }
  }

  async remove(id: number) {
    await this.findOne(id);

    await this.prisma.book.delete({
      where: { id },
    });

    return {
      message: `Book with ID ${id} deleted successfully.`,
    };
  }
}
