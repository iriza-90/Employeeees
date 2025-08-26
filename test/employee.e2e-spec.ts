import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import  request from 'supertest';
import { AppModule } from '../src/app.module';
import { DataSource } from 'typeorm';
import { User } from '../src/auth/user.entity';
import { Employee } from '../src/employee/employee.entity';

describe('Employee Integration (e2e)', () => {
  let app: INestApplication;
  let dataSource: DataSource;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    dataSource = app.get(DataSource);
    await dataSource.synchronize(true); // reset DB
  });

  afterAll(async () => {
    await app.close();
  });

  it('should create a new employee', async () => {
    const res = await request(app.getHttpServer())
      .post('/employee')
      .send({ name: 'Iriza', email: 'iriza@test.com', role: 'EMPLOYEE' })
      .expect(201);

    expect(res.body).toHaveProperty('id');
    expect(res.body.name).toBe('Iriza');
  });
});
