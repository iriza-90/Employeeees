import { Test, TestingModule } from '@nestjs/testing';
import { AttendanceController } from './attendance.controller';
import { AttendanceService } from './attendance.service';
import { ForbiddenException } from '@nestjs/common';

describe('AttendanceController', () => {
  let controller: AttendanceController;
  const mockService = {
    recordAttendance: jest.fn(),
    getAllAttendance: jest.fn(),
    getAttendanceForEmployee: jest.fn(),
    getAttendanceByIdForUser: jest.fn(),
    generatePdfReport: jest.fn(),
    generateExcelReport: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AttendanceController],
      providers: [{ provide: AttendanceService, useValue: mockService }],
    }).compile();

    controller = module.get<AttendanceController>(AttendanceController);
  });

  afterEach(() => jest.clearAllMocks());

  it('should forbid non-admin from marking attendance', async () => {
    const req = { user: { role: 'EMPLOYEE', id: 1 } };
    await expect(controller.markAttendance(req, { employeeId: 1, status: 'IN' }))
      .rejects.toThrow(ForbiddenException);
  });

  it('should allow admin to mark attendance', async () => {
    const req = { user: { role: 'ADMIN', id: 1 } };
    mockService.recordAttendance.mockResolvedValue('ok');
    expect(await controller.markAttendance(req, { employeeId: 1, status: 'IN' })).toBe('ok');
  });

  it('should forbid non-admin from fetching all attendance', async () => {
    const req = { user: { role: 'EMPLOYEE' } };
    await expect(controller.getAll(req)).rejects.toThrow(ForbiddenException);
  });

  it('should allow admin to fetch all attendance', async () => {
    const req = { user: { role: 'ADMIN' } };
    mockService.getAllAttendance.mockResolvedValue('all');
    expect(await controller.getAll(req)).toBe('all');
  });

  it('should forbid employee from viewing another employee attendance', async () => {
    const req = { user: { role: 'EMPLOYEE', id: 1 } };
    await expect(controller.getByEmployee(req, 2)).rejects.toThrow(ForbiddenException);
  });

  it('should allow employee to view own attendance', async () => {
    const req = { user: { role: 'EMPLOYEE', id: 1 } };
    mockService.getAttendanceForEmployee.mockResolvedValue('ok');
    expect(await controller.getByEmployee(req, 1)).toBe('ok');
  });
});
