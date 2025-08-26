import { Test, TestingModule } from '@nestjs/testing';
import { AttendanceService } from './attendance.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Attendance } from './attendance.entity';
import { Employee } from '../employee/employee.entity';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Queue } from 'bull';
import { GrokService } from './grok.service';
import { PdfService } from './reports/pdf/pdf.servicee';
import { ExcelService } from './reports/excel/excel.service';

describe('AttendanceService', () => {
  let service: AttendanceService;

  const mockAttendanceRepo = { create: jest.fn(), save: jest.fn(), findAndCount: jest.fn(), findOne: jest.fn() };
  const mockEmployeeRepo = { findOne: jest.fn() };
  const mockQueue = { add: jest.fn() };
  const mockGrokService = { generateAttendanceEmail: jest.fn() };
  const mockPdfService = { generateAttendanceReport: jest.fn() };
  const mockExcelService = { generateAttendanceExcel: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AttendanceService,
        { provide: getRepositoryToken(Attendance), useValue: mockAttendanceRepo },
        { provide: getRepositoryToken(Employee), useValue: mockEmployeeRepo },
        { provide: 'BullQueue_attendance-email', useValue: mockQueue },
        { provide: GrokService, useValue: mockGrokService },
        { provide: PdfService, useValue: mockPdfService },
        { provide: ExcelService, useValue: mockExcelService },
      ],
    }).compile();

    service = module.get<AttendanceService>(AttendanceService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('recordAttendance', () => {
    it('should save attendance and push email', async () => {
      const dto = { employeeId: 1, status: 'IN' };
      const employee = { id: 1, name: 'John', email: 'a@test.com' };
      mockEmployeeRepo.findOne.mockResolvedValue(employee);
      mockAttendanceRepo.create.mockReturnValue(dto);
      const saved = { ...dto, id: 1, timestamp: new Date() };
      mockAttendanceRepo.save.mockResolvedValue(saved);
      mockGrokService.generateAttendanceEmail.mockResolvedValue('msg');

      const result = await service.recordAttendance(dto, 99);

      expect(mockAttendanceRepo.create).toHaveBeenCalledWith({ employee, status: dto.status, timestamp: expect.any(Date) });
      expect(mockAttendanceRepo.save).toHaveBeenCalledWith(dto);
      expect(mockQueue.add).toHaveBeenCalledWith('attendanceEmail', expect.objectContaining({ to: employee.email }));
      expect(result).toEqual(saved);
    });

    it('should throw if employee not found', async () => {
      mockEmployeeRepo.findOne.mockResolvedValue(null);
      await expect(service.recordAttendance({ employeeId: 1, status: 'IN' }, 99))
        .rejects.toThrow(NotFoundException);
    });
  });

  describe('getAttendanceByIdForUser', () => {
    it('should throw if record not found', async () => {
      mockAttendanceRepo.findOne.mockResolvedValue(null);
      await expect(service.getAttendanceByIdForUser(1, { id: 1, role: 'EMPLOYEE' }))
        .rejects.toThrow(NotFoundException);
    });

    it('should throw if user is employee and not owner', async () => {
      mockAttendanceRepo.findOne.mockResolvedValue({ id: 1, employee: { id: 2 } });
      await expect(service.getAttendanceByIdForUser(1, { id: 1, role: 'EMPLOYEE' }))
        .rejects.toThrow(ForbiddenException);
    });

    it('should return record if admin or owner', async () => {
      const record = { id: 1, employee: { id: 1 } };
      mockAttendanceRepo.findOne.mockResolvedValue(record);
      expect(await service.getAttendanceByIdForUser(1, { id: 1, role: 'EMPLOYEE' })).toEqual(record);
      expect(await service.getAttendanceByIdForUser(1, { id: 999, role: 'ADMIN' })).toEqual(record);
    });
  });

  describe('generatePdfReport', () => {
    it('should call pdf service', async () => {
      const buf = Buffer.from('pdf');
      mockPdfService.generateAttendanceReport.mockResolvedValue(buf);
      expect(await service.generatePdfReport([])).toBe(buf);
    });
  });

  describe('generateExcelReport', () => {
    it('should call excel service', async () => {
      const buf = Buffer.from('excel');
      mockExcelService.generateAttendanceExcel.mockResolvedValue(buf);
      expect(await service.generateExcelReport([])).toBe(buf);
    });
  });
});
