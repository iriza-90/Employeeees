import { Injectable, BadRequestException, UnauthorizedException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { JwtService } from '@nestjs/jwt';
import { User } from './user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { transporter } from './utils/mailer';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    private readonly jwtService: JwtService
  ) {}

  // Register admin
  async register(dto: RegisterDto): Promise<User> {
    const existing = await this.userRepo.findOne({ where: { email: dto.email } });
    if (existing) throw new BadRequestException('Email already in use');

    const hashed = await bcrypt.hash(dto.password, 10);

    const admin = this.userRepo.create({
      ...dto,
      password: hashed,
      role: 'ADMIN',
    });

    return this.userRepo.save(admin);
  }

  // Login (for both admin and employees)
  async login(dto: LoginDto) {
    const user = await this.userRepo.findOne({ where: { email: dto.email } });
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const match = await bcrypt.compare(dto.password, user.password);
    if (!match) throw new UnauthorizedException('Invalid credentials');

    const payload = { sub: user.id, email: user.email, role: user.role };
    const access_token = await this.jwtService.signAsync(payload);

    return { access_token };
  }

  // Forgot password
  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.userRepo.findOne({ where: { email: dto.email } });
    if (!user) throw new NotFoundException('User not found');

    const token = crypto.randomBytes(32).toString('hex');
    user.resetToken = token;
    user.resetTokenExpiry = new Date(Date.now() + 15 * 60 * 1000); // 15 min
    await this.userRepo.save(user);

    const resetLink = `http://localhost:3000/auth/reset-password?token=${token}`;
    await transporter.sendMail({
      from: '"EmployeeApp" <noreply@employeeapp.com>',
      to: user.email,
      subject: 'Reset Password',
      html: `<a href="${resetLink}">Reset your password</a>`,
    });

    return { message: 'Reset link sent to email' };
  }

  // Reset password
  async resetPassword(dto: ResetPasswordDto) {
    const user = await this.userRepo.findOne({
      where: { resetToken: dto.token, resetTokenExpiry: MoreThan(new Date()) },
    });
    if (!user) throw new BadRequestException('Token is invalid or expired');

    user.password = await bcrypt.hash(dto.newPassword, 10);
    user.resetToken = undefined;
    user.resetTokenExpiry = undefined;
    await this.userRepo.save(user);

    return { message: 'Password reset successfully' };
  }
}
