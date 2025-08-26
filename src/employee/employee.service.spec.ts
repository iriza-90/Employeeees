import { Test, TestingModule } from '@nestjs/testing';
import { EmployeeService } from './employee.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Employee } from './employee.entity';
import { User } from '../auth/user.entity';
import { Repository } from 'typeorm';
import { ForbiddenException, NotFoundException } from '@nestjs/common';

describe('EmployeeService', () => {
  let service: EmployeeService;
  let mockEmployeeRepo: Partial<Repository<Employee>>;
  let mockUserRepo: Partial<Repository<User>>;

  beforeEach(async () => {
    mockEmployeeRepo = {
      create: jest.fn(),
      save: jest.fn(),
      findOne: jest.fn(),
      find: jest.fn(),
      remove: jest.fn(),
    };

    mockUserRepo = {
      create: jest.fn(),
      save: jest.fn(),
      findOne: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmployeeService,
        { provide: getRepositoryToken(Employee), useValue: mockEmployeeRepo },
        { provide: getRepositoryToken(User), useValue: mockUserRepo },
      ],
    }).compile();

    service = module.get<EmployeeService>(EmployeeService);
  });

  it('should create a new employee and linked user', async () => {
    const adminId = 99;
    const dto = { 
      name: 'John Doe', 
      email: 'john@test.com', 
      password: 'password', 
      position: 'Developer', 
      phone: '1234567890' 
    };

    const user = { id: 1, name: dto.name, email: dto.email, role: 'EMPLOYEE', password: 'hashed' } as User;
    mockUserRepo.findOne = jest.fn().mockResolvedValue(null);
    mockUserRepo.create = jest.fn().mockReturnValue(user);
    mockUserRepo.save = jest.fn().mockResolvedValue(user);

    const employee = { 
      id: 1, 
      name: dto.name, 
      email: dto.email, 
      position: dto.position, 
      phone: dto.phone, 
      user, 
      createdByAdmin: { id: adminId } as User 
    } as Employee;

    mockEmployeeRepo.create = jest.fn().mockReturnValue(employee);
    mockEmployeeRepo.save = jest.fn().mockResolvedValue(employee);

    const result = await service.createEmployee(adminId, dto);

    expect(result).not.toBeNull();
    expect(result.user).not.toBeNull();
    expect(result.user?.email).toBe(dto.email);
    expect(mockUserRepo.save).toHaveBeenCalled();
    expect(mockEmployeeRepo.save).toHaveBeenCalled();
  });

  it('should throw ForbiddenException if user email exists', async () => {
    const dto = { name: 'Test', email: 'exist@test.com', password: 'pass', position: 'Dev', phone: '123' };
    mockUserRepo.findOne = jest.fn().mockResolvedValue({ id: 1 } as User);

    await expect(service.createEmployee(1, dto)).rejects.toThrow(ForbiddenException);
  });

  it('should return employee profile by userId', async () => {
    const employee = { id: 1, name: 'John', email: 'john@test.com', user: { id: 1, email: 'john@test.com' } } as Employee;
    mockEmployeeRepo.findOne = jest.fn().mockResolvedValue(employee);

    const result = await service.getEmployeeProfile(1);
    expect(result.user?.email).toBe('john@test.com');
  });

  it('should throw NotFoundException when employee not found', async () => {
    mockEmployeeRepo.findOne = jest.fn().mockResolvedValue(null);
    await expect(service.getEmployeeProfile(999)).rejects.toThrow(NotFoundException);
  });
});
