import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { Attendance } from './attendance.entity';
import { Employee } from '../employee/employee.entity';
import { AttendanceController } from './attendance.controller';
import { AttendanceService } from './attendance.service';
import { EmailProcessor } from './attendance.processor';
import { GrokService } from './grok.service';
import { PdfService } from './reports/pdf/pdf.servicee';
import { ExcelService } from './reports/excel/excel.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Attendance, Employee]),
    BullModule.registerQueue({ name: 'attendance-email' }),
  ],
  controllers: [AttendanceController],
  providers: [AttendanceService, EmailProcessor, GrokService, PdfService, ExcelService],
})
export class AttendanceModule {}
