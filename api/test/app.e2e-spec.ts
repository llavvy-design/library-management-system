
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

describe('AppController (e2e)', () => {
  let app: INestApplication<App> | undefined;

  const originalJwtSecret = process.env.JWT_SECRET;

  // A database-free Prisma substitute for this HTTP health-check test.
  const prismaMock = {
    $connect: async () => undefined,
    $disconnect: async () => undefined,
  };

  beforeEach(async () => {
    process.env.JWT_SECRET =
      originalJwtSecret || 'test-only-jwt-secret-not-for-production';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaMock)
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET)', async () => {
    if (!app) {
      throw new Error('NestJS application was not initialized.');
    }

    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  afterEach(async () => {
    if (app) {
      await app.close();
      app = undefined;
    }

    if (originalJwtSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalJwtSecret;
    }
  });
});
