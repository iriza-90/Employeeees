import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { Employee } from './employee/employee.entity';
import { Attendance } from './attendance/attendance.entity';

export const AppDataSource = new DataSource({
  type: 'postgres', 
  host: 'localhost',
  port: 5434    ,
  username: process.env.USERNAME,
  password: process.env.PASS,
  database: process.env.DB,
  entities: [Employee, Attendance],
  migrations: ['./src/migrations/*.ts'],
  synchronize: false,
});
