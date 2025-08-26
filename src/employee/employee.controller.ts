import { Controller, Get, Post, Patch, Delete, Body, Param, Req, UseGuards } from '@nestjs/common';
import { EmployeeService } from './employee.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CreateEmployeeDto, UpdateEmployeeDto } from './employee.dto';
import { ApiBearerAuth } from '@nestjs/swagger';

@ApiBearerAuth('access-token')
@Controller('employees')
@UseGuards(JwtAuthGuard, RolesGuard)
export class EmployeeController {
  constructor(private readonly employeeService: EmployeeService) {}

  // 👑 Admin creates employee
  @Roles('ADMIN')
  @Post()
  createEmployee(@Req() req, @Body() dto: CreateEmployeeDto) {
    console.log('📥 Controller got user:', req.user);
    return this.employeeService.createEmployee(req.user.id, dto);
  }

  // 👑 Admin gets their employees
  @Roles('ADMIN')
  @Get('my')
  getMyEmployees(@Req() req) {
    return this.employeeService.getEmployeesByAdmin(req.user.id);
  }

  @Roles('EMPLOYEE')
  @Get('me')
  getProfile(@Req() req) {
    return this.employeeService.getEmployeeProfile(req.user.id);
  }
  
  // 👑 Admin updates employee
  @Roles('ADMIN')
  @Patch(':id')
  updateEmployee(@Req() req, @Param('id') id: number, @Body() dto: UpdateEmployeeDto) {
    return this.employeeService.updateEmployee(req.user.id, id, dto);
  }

  // 👑 Admin deletes employee
  @Roles('ADMIN')
  @Delete(':id')
  deleteEmployee(@Req() req, @Param('id') id: number) {
    return this.employeeService.deleteEmployee(req.user.id, id);
  }
}
