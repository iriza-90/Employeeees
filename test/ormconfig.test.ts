import { DataSource } from 'typeorm';
import { User } from '../src/auth/user.entity';
import { Employee } from '../src/employee/employee.entity';
import { Attendance } from '../src/attendance/attendance.entity';

export const testDataSource = new DataSource({
  type: 'postgres',
  host: 'localhost',
  port: 5434,
  username: 'postgres',
  password: 'ihms@J1976',
  database: 'employee_test',
  entities: [User, Employee, Attendance],
  synchronize: true, 
});
