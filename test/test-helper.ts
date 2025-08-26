import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '../src/app.module';
import { testDataSource } from './ormconfig.test';

export const setupTestApp = async (): Promise<INestApplication> => {
  await testDataSource.initialize();

  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = moduleRef.createNestApplication();
  await app.init();

  return app;
};

// Optional: reset DB between tests
export const resetDB = async () => {
  const entities = testDataSource.entityMetadatas;
  for (const entity of entities) {
    const repo = testDataSource.getRepository(entity.name);
    await repo.query(`TRUNCATE TABLE "${entity.tableName}" RESTART IDENTITY CASCADE;`);
  }
};
