import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

describe('AuthController', () => {
  let controller: AuthController;
  let service: AuthService;

  const mockAuthService = {
    register: jest.fn(),
    login: jest.fn(),
    forgotPassword: jest.fn(),
    resetPassword: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: mockAuthService }],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    service = module.get<AuthService>(AuthService);

    jest.clearAllMocks(); // reset mocks before each test
  });

  describe('registerAdmin', () => {
    it('should call AuthService.register and return user', async () => {
      const dto: RegisterDto = { email: 'test@test.com', password: '123456', name: 'Test Admin', role: 'ADMIN' };
      mockAuthService.register.mockResolvedValue({ id: 1, ...dto });

      const result = await controller.registerAdmin(dto);
      expect(result).toEqual({ id: 1, ...dto });
      expect(mockAuthService.register).toHaveBeenCalledWith(dto);
    });
  });

  describe('login', () => {
    it('should call AuthService.login and return access token', async () => {
      const dto: LoginDto = { email: 'user@test.com', password: '123456' };
      mockAuthService.login.mockResolvedValue({ access_token: 'fake-token' });

      const result = await controller.login(dto);
      expect(result).toEqual({ message: 'Login successful', access_token: 'fake-token' });
      expect(mockAuthService.login).toHaveBeenCalledWith(dto);
    });
  });

  describe('forgotPassword', () => {
    it('should call AuthService.forgotPassword and return message', async () => {
      const dto: ForgotPasswordDto = { email: 'user@test.com' };
      mockAuthService.forgotPassword.mockResolvedValue({ message: 'Reset link sent to email' });

      const result = await controller.forgotPassword(dto);
      expect(result).toEqual({ message: 'Reset link sent to email' });
      expect(mockAuthService.forgotPassword).toHaveBeenCalledWith(dto);
    });
  });

  describe('resetPassword', () => {
    it('should call AuthService.resetPassword and return message', async () => {
      const dto: ResetPasswordDto = { token: 'token123', newPassword: 'newpass' };
      mockAuthService.resetPassword.mockResolvedValue({ message: 'Password reset successfully' });

      const result = await controller.resetPassword(dto);
      expect(result).toEqual({ message: 'Password reset successfully' });
      expect(mockAuthService.resetPassword).toHaveBeenCalledWith(dto);
    });
  });
});
