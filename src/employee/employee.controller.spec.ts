import { Test, TestingModule } from '@nestjs/testing';
import { EmployeeController } from './employee.controller';
import { EmployeeService } from './employee.service';
import { CreateEmployeeDto } from './employee.dto';

describe('EmployeeController', () => {
  let controller: EmployeeController;
  let service: EmployeeService;

  const mockService = {
    createEmployee: jest.fn(),
    getEmployeesByAdmin: jest.fn(),
    getEmployeeProfile: jest.fn(),
    updateEmployee: jest.fn(),
    deleteEmployee: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EmployeeController],
      providers: [{ provide: EmployeeService, useValue: mockService }],
    }).compile();

    controller = module.get<EmployeeController>(EmployeeController);
    service = module.get<EmployeeService>(EmployeeService);
  });

  it('should create employee', async () => {
    const dto: CreateEmployeeDto = { name: 'John', email: 'john@test.com', password: 'pass', position: 'Dev', phone: '123' };
    const req = { user: { id: 1, role: 'ADMIN' } };
    const employeeResult = { id: 1, user: { email: dto.email } };
    mockService.createEmployee.mockResolvedValue(employeeResult);

    const result = await controller.createEmployee(req, dto);
    expect(result.user?.email).toBe(dto.email);
    expect(mockService.createEmployee).toHaveBeenCalledWith(1, dto);
  });

  it('should return profile for employee', async () => {
    const req = { user: { id: 1, role: 'EMPLOYEE' } };
    const profile = { id: 1, user: { email: 'john@test.com' } };
    mockService.getEmployeeProfile.mockResolvedValue(profile);

    const result = await controller.getProfile(req);
    expect(result.user?.email).toBe('john@test.com');
  });
});
