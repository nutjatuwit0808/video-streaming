import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('Courses API (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.enableCors({ origin: 'http://localhost:3000' });
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /api/courses/:id returns course', () => {
    return request(app.getHttpServer())
      .get('/api/courses/intro-streaming')
      .expect(200)
      .expect((res) => {
        const body = res.body as { id: string; lessonIds: string[] };
        expect(body.id).toBe('intro-streaming');
        expect(body.lessonIds).toHaveLength(3);
      });
  });

  it('GET /api/courses/:id/lessons returns lessons with manifestUrl', () => {
    return request(app.getHttpServer())
      .get('/api/courses/intro-streaming/lessons')
      .expect(200)
      .expect((res) => {
        const body = res.body as { manifestUrl: string }[];
        expect(Array.isArray(body)).toBe(true);
        expect(body[0]?.manifestUrl).toMatch(/^\/media\/hls\//);
      });
  });
});
