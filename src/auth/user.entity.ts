import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Employee } from '../employee/employee.entity';

export type UserRole = 'ADMIN' | 'EMPLOYEE';

@Entity('Users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column({ type: 'enum', enum: ['ADMIN', 'EMPLOYEE'] })
  role: UserRole;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ nullable: true })
  resetToken?: string;

  @Column({ nullable: true, type: 'timestamptz' })
  resetTokenExpiry?: Date;

  @OneToMany(() => Employee, (employee) => employee.createdByAdmin)
  employees: Employee[];
}
