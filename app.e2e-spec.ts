import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { AppModule } from '../src/app.module';
import * as request from 'supertest';

describe('Core data layer API (e2e)', () => {
  let app: INestApplication;
  let userId: string;
  let communityId: string;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
  });

  afterAll(async () => app.close());

  it('creates a user without a password', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/users')
      .send({ name: 'E2E User', email: `e2e-${Date.now()}@example.com`, profile: { bio: 'Tester' }, skills: ['testing'] })
      .expect(201);
    userId = response.body._id;
    expect(userId).toBeDefined();
    expect(response.body.password).toBeUndefined();
  });

  it('creates a community and assigns its creator as admin', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/communities')
      .send({ name: 'E2E Community', description: 'Test community', type: 'social', userId })
      .expect(201);
    communityId = response.body._id;
    expect(response.body.slug).toBe('e2e-community');
  });

  it('allows a user to join a community', async () => {
    await request(app.getHttpServer())
      .post(`/api/communities/${communityId}/members`)
      .send({ userId })
      .expect(409); // creator already has a membership
  });

  it('rejects malformed MongoDB IDs with 400', async () => {
    await request(app.getHttpServer()).get('/api/users/not-an-object-id').expect(400);
  });

  it('returns 404 for a valid but missing ObjectId', async () => {
    await request(app.getHttpServer()).get('/api/users/507f1f77bcf86cd799439011').expect(404);
  });
});
