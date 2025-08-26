import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { Employee } from './employee.entity';
import { CreateEmployeeDto, UpdateEmployeeDto } from './employee.dto';
import { User } from '../auth/user.entity';

@Injectable()
export class EmployeeService {
  constructor(
    @InjectRepository(Employee) private employeeRepo: Repository<Employee>,
    @InjectRepository(User) private userRepo: Repository<User>
  ) {}

  // 👑 Admin creates employee (with linked User account)
  async createEmployee(adminId: number, data: CreateEmployeeDto) {
    const existingUser = await this.userRepo.findOne({ where: { email: data.email } });
    if (existingUser) {
      throw new ForbiddenException('User with this email already exists');
    }

    const hashed = await bcrypt.hash(data.password, 10);
    const user = this.userRepo.create({
      name: data.name,
      email: data.email,
      password: hashed,
      role: 'EMPLOYEE',
    });
    await this.userRepo.save(user);

    const employee = this.employeeRepo.create({
      name: data.name,
      email: data.email,
      position: data.position,
      phone: data.phone,
      user,
      createdByAdmin: { id: adminId } as User,
    });
    await this.employeeRepo.save(employee);

    return this.stripEmployee(employee);
  }

  // 👑 Get all employees under one admin
  async getEmployeesByAdmin(adminId: number) {
    const employees = await this.employeeRepo.find({
      where: { createdByAdmin: { id: adminId } },
      relations: ['user', 'createdByAdmin'],
    });
    return employees.map(e => this.stripEmployee(e));
  }

  // 👷 Employee fetches own profile
  async getEmployeeProfile(userId: number) {
    const employee = await this.employeeRepo.findOne({
      where: { user: { id: userId } },
      relations: ['user', 'createdByAdmin'],
    });
    if (!employee) throw new NotFoundException('Employee not found');
    return this.stripEmployee(employee);
  }

  // 👑 Admin updates employee
  async updateEmployee(adminId: number, employeeId: number, dto: UpdateEmployeeDto) {
    const employee = await this.employeeRepo.findOne({
      where: { id: employeeId },
      relations: ['createdByAdmin'],
    });
    if (!employee) throw new NotFoundException('Employee not found');
    if (employee.createdByAdmin.id !== adminId) throw new ForbiddenException('Cannot edit');

    Object.assign(employee, dto);
    const updated = await this.employeeRepo.save(employee);
    return this.stripEmployee(updated);
  }

  // 👑 Admin deletes employee
  async deleteEmployee(adminId: number, employeeId: number) {
    const employee = await this.employeeRepo.findOne({
      where: { id: employeeId },
      relations: ['createdByAdmin'],
    });
    if (!employee) throw new NotFoundException('Employee not found');
    if (employee.createdByAdmin.id !== adminId) throw new ForbiddenException('Cannot delete');

    await this.employeeRepo.remove(employee);
    return { message: 'Employee deleted successfully' };
  }

  // 🧹 Utility: remove sensitive fields before returning
  private stripEmployee(employee: Employee) {
    if (!employee) return null;
    const { user, ...rest } = employee;
    return {
      ...rest,
      user: user
        ? { id: user.id, email: user.email, name: user.name, role: user.role }
        : null,
    };
  }
}
