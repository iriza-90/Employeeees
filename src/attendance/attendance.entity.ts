import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    CreateDateColumn,
    JoinColumn,
  } from 'typeorm';
  import { Employee } from '../employee/employee.entity';
  
  export type AttendanceStatus = 'IN' | 'OUT';
  
  @Entity('attendance')
  export class Attendance {
    @PrimaryGeneratedColumn()
    id: number;
  
    @ManyToOne(() => Employee, { eager: true, onDelete: 'CASCADE' })
    @JoinColumn({ name: 'employeeId' })
    employee: Employee;
  
    @Column({ type: 'enum', enum: ['IN', 'OUT'] })
    status: AttendanceStatus;
  
    @CreateDateColumn()
    timestamp: Date;
  }
  