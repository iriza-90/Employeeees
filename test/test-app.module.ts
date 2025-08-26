import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../src/auth/auth.module';
import { EmployeeModule } from '../src/employee/employee.module';
import { AttendanceModule } from '../src/attendance/attendance.module';
import { User } from '../src/auth/user.entity';
import { Employee } from '../src/employee/employee.entity';
import { Attendance } from '../src/attendance/attendance.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5434,
      username: 'postgres',
      password: 'ihms@J1976',
      database: 'employee_test',
      entities: [User, Employee, Attendance],
      synchronize: true,
    }),
    AuthModule,
    EmployeeModule,
    AttendanceModule, 
  ],
})
export class TestAppModule {}


