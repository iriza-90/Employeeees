import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { User } from './auth/user.entity';
import { Employee } from './employee/employee.entity';
import { Attendance } from './attendance/attendance.entity';
import { AuthModule } from './auth/auth.module';
import { EmployeeModule } from './employee/employee.module';
import { AttendanceModule } from './attendance/attendance.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5434,
      username: 'postgres',
      password: 'ihms@J1976',
      database: 'employee_sys',
      entities: [User, Employee, Attendance],
      synchronize: true,
    }),
    BullModule.forRoot({
      redis: { host: 'localhost', port: 6379 },
     
    }),
    AuthModule,
    EmployeeModule,
    AttendanceModule,
  ],
})
export class AppModule {}
