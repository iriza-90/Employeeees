import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from './user.entity';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import { Repository } from 'typeorm';

// MOCK BCRYPT
jest.mock('bcrypt', () => ({
  compare: jest.fn(),
}));
import * as bcrypt from 'bcrypt';

describe('AuthService', () => {
  let service: AuthService;
  let userRepo: Partial<Repository<User>>;
  let jwtService: Partial<JwtService>;

  beforeEach(async () => {
    userRepo = { findOne: jest.fn() };
    jwtService = { signAsync: jest.fn().mockResolvedValue('dummy-token') };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(User), useValue: userRepo },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should login successfully with correct credentials', async () => {
    const dto = { email: 'test@example.com', password: 'password123' };
    const user = { id: 1, email: dto.email, password: 'hashedpassword', role: 'EMPLOYEE' } as User;

    (userRepo.findOne as jest.Mock).mockResolvedValue(user);
    (bcrypt.compare as jest.Mock).mockResolvedValue(true); // MOCK CORRECT PASSWORD

    const result = await service.login(dto);

    expect(result).toHaveProperty('access_token', 'dummy-token');
    expect(jwtService.signAsync).toHaveBeenCalledWith({ sub: user.id, email: user.email, role: user.role });
  });

  it('should throw UnauthorizedException for wrong password', async () => {
    const dto = { email: 'test@example.com', password: 'wrongpass' };
    const user = { id: 1, email: dto.email, password: 'hashedpassword', role: 'EMPLOYEE' } as User;

    (userRepo.findOne as jest.Mock).mockResolvedValue(user);
    (bcrypt.compare as jest.Mock).mockResolvedValue(false); // MOCK WRONG PASSWORD

    await expect(service.login(dto)).rejects.toThrow(UnauthorizedException);
  });

  it('should throw UnauthorizedException if user not found', async () => {
    (userRepo.findOne as jest.Mock).mockResolvedValue(null);
    const dto = { email: 'notfound@example.com', password: 'any' };

    await expect(service.login(dto)).rejects.toThrow(UnauthorizedException);
  });
});
