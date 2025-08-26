import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import  request from 'supertest';
import { AppModule } from '../src/app.module';
import { DataSource } from 'typeorm';

describe('Attendance Module (e2e)', () => {
  let app: INestApplication;
  let token: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // register & login admin to get JWT token
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: 'admin@test.com', password: 'admin123', role: 'ADMIN' });

    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'admin@test.com', password: 'admin123' });

    token = res.body.access_token;
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /attendance → should mark attendance', async () => {
    const res = await request(app.getHttpServer())
      .post('/attendance')
      .set('Authorization', `Bearer ${token}`)
      .send({ employeeId: 1, status: 'IN' })
      .expect(201);

    expect(res.body).toHaveProperty('id');
    expect(res.body.status).toBe('IN');
  });
});
