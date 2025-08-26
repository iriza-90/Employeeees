import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { EmailProcessor } from './attendance.processor';
import { AttendanceService } from './attendance.service';
import { GrokService } from './grok.service';

@Module({
  imports: [
    BullModule.registerQueue({ name: 'attendance-email' }),
  ],
  providers: [EmailProcessor, AttendanceService, GrokService],
  exports: [BullModule],
})
export class AttendanceQueueModule {}
