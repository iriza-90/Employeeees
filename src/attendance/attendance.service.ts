import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere } from 'typeorm';
import { Attendance } from './attendance.entity';
import { Employee } from '../employee/employee.entity';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { InjectQueue } from '@nestjs/bull';
import type { Queue } from 'bull';
import { GrokService } from './grok.service';
import { PdfService } from './reports/pdf/pdf.servicee';
import { ExcelService } from './reports/excel/excel.service';

@Injectable()
export class AttendanceService {
  constructor(
    @InjectRepository(Attendance)
    private readonly attendanceRepo: Repository<Attendance>,
    @InjectRepository(Employee)
    private readonly employeeRepo: Repository<Employee>,

    @InjectQueue('attendance-email')
    private readonly emailQueue: Queue, 

    private readonly grokService: GrokService,
    private readonly pdfService: PdfService,
    private readonly excelService: ExcelService,
  ) {}

 
  async recordAttendance(dto: CreateAttendanceDto, adminId: number) {
    const employee = await this.employeeRepo.findOne({
      where: { id: dto.employeeId },
    });
    if (!employee) throw new NotFoundException('Employee not found');

    const attendance = this.attendanceRepo.create({
      employee,
      status: dto.status,
      timestamp: new Date(),
    
    });

    const saved = await this.attendanceRepo.save(attendance);

   
    const message = await this.grokService.generateAttendanceEmail(
      employee.name,
      dto.status,
      saved.timestamp.toISOString(),
    );

    await this.emailQueue.add('attendanceEmail', {
      to: employee.email,
      name: employee.name,
      status: dto.status,
      timestamp: saved.timestamp.toISOString(),
      message,
    });

    return saved;
  }

  /** Admin: list all, paginated */
  async getAllAttendance(page = 1, limit = 50) {
    const take = Math.max(1, Math.min(200, limit));
    const skip = Math.max(0, (page - 1) * take);

    const [data, total] = await this.attendanceRepo.findAndCount({
      relations: ['employee'],
      order: { timestamp: 'DESC' },
      skip,
      take,
    });

    return {
      data,
      meta: {
        page,
        limit: take,
        total,
        pageCount: Math.ceil(total / take),
      },
    };
  }

  
  async getAttendanceForEmployee(employeeId: number, page = 1, limit = 50) {
    const take = Math.max(1, Math.min(200, limit));
    const skip = Math.max(0, (page - 1) * take);

    const [data, total] = await this.attendanceRepo.findAndCount({
      where: { employee: { id: employeeId } } as FindOptionsWhere<Attendance>,
      relations: ['employee'],
      order: { timestamp: 'DESC' },
      skip,
      take,
    });

    return {
      data,
      meta: {
        page,
        limit: take,
        total,
        pageCount: Math.ceil(total / take),
      },
    };
  }

  
  async getAttendanceByIdForUser(id: number, user: { id: number; role: string }) {
    const record = await this.attendanceRepo.findOne({
      where: { id },
      relations: ['employee'],
    });
    if (!record) throw new NotFoundException('Attendance record not found');

    if (user.role !== 'ADMIN' && record.employee?.id !== user.id) {
      throw new ForbiddenException('Not allowed to access this record');
    }
    return record;
  }

 
  async generatePdfReport(data: Attendance[]): Promise<Buffer> {
    return this.pdfService.generateAttendanceReport(data);
  }

  
  async generateExcelReport(data: Attendance[]): Promise<Buffer> {
    return this.excelService.generateAttendanceExcel(data);
  }
}
