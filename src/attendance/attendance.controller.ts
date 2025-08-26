import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  UseGuards,
  Req,
  ForbiddenException,
  Query,
  ParseIntPipe,
  Res,
} from '@nestjs/common';
import { AttendanceService } from './attendance.service';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { Response } from 'express';

@ApiTags('Attendance')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('attendance')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

 
  @Post()
  async markAttendance(@Req() req, @Body() dto: CreateAttendanceDto) {
    if (req.user.role !== 'ADMIN') {
      throw new ForbiddenException('Only admins can mark attendance');
    }
    return this.attendanceService.recordAttendance(dto, req.user.id);
  }

  
  @Get()
  async getAll(
    @Req() req,
    @Query('page') page = '1',
    @Query('limit') limit = '50',
  ) {
    if (req.user.role !== 'ADMIN') {
      throw new ForbiddenException('Only admins can view all attendance');
    }
    return this.attendanceService.getAllAttendance(Number(page), Number(limit));
  }

  
  @Get('employee/:employeeId')
  async getByEmployee(
    @Req() req,
    @Param('employeeId', ParseIntPipe) employeeId: number,
    @Query('page') page = '1',
    @Query('limit') limit = '50',
  ) {
    if (req.user.role === 'EMPLOYEE' && req.user.id !== employeeId) {
      throw new ForbiddenException('You can only view your own attendance');
    }
    return this.attendanceService.getAttendanceForEmployee(
      employeeId,
      Number(page),
      Number(limit),
    );
  }

  
  @Get(':id')
  async getOne(@Req() req, @Param('id', ParseIntPipe) id: number) {
    return this.attendanceService.getAttendanceByIdForUser(id, req.user);
  }

 
  @Get('report/pdf')
  async reportPdf(@Req() req, @Res() res: Response) {
    if (req.user.role !== 'ADMIN') {
      throw new ForbiddenException('Only admins can generate reports');
    }
    const { data } = await this.attendanceService.getAllAttendance(1, 1000);
    const buf = await this.attendanceService.generatePdfReport(data);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename=attendance-report.pdf',
      'Content-Length': buf.length,
    });
    res.end(buf);
  }

 
  @Get('report/excel')
  async reportExcel(@Req() req, @Res() res: Response) {
    if (req.user.role !== 'ADMIN') {
      throw new ForbiddenException('Only admins can generate reports');
    }
    const { data } = await this.attendanceService.getAllAttendance(1, 1000);
    const buf = await this.attendanceService.generateExcelReport(data);

    res.set({
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename=attendance-report.xlsx',
      'Content-Length': buf.length,
    });
    res.end(buf);
  }
}
