import { Test, TestingModule } from '@nestjs/testing';
import {
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { UsersRepository } from '../users/users.repository';
import { User } from '../users/entities/user.entity';
import { UserRole } from '../common/enums/user-role.enum';

const mockUser = {
  id: 1,
  email: 'user@example.com',
  password: '$2b$10$hashed',
  name: 'Test User',
  role: UserRole.USER,
} as User;

describe('AuthService', () => {
  let service: AuthService;
  let usersRepository: UsersRepository;

  const mockJwtService = {
    sign: jest.fn().mockReturnValue('mock-jwt-token'),
  };

  const mockConfigService = {
    get: jest.fn((key: string) => {
      if (key === 'JWT_ACCESS_EXPIRY') return '15m';
      if (key === 'JWT_REFRESH_EXPIRY') return '7d';
      return 'secret';
    }),
  };

  const mockUsersRepository = {
    findByEmail: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    createRefreshToken: jest.fn(),
    findRefreshToken: jest.fn(),
    revokeRefreshToken: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: JwtService, useValue: mockJwtService },
        { provide: ConfigService, useValue: mockConfigService },
        { provide: UsersRepository, useValue: mockUsersRepository },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    usersRepository = module.get<UsersRepository>(UsersRepository);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('register', () => {
    it('should register a new user and return tokens', async () => {
      mockUsersRepository.findByEmail.mockResolvedValue(null);
      mockUsersRepository.create.mockResolvedValue(mockUser);
      mockUsersRepository.createRefreshToken.mockResolvedValue({});

      const result = await service.register(
        'user@example.com',
        'password123',
        'Test User',
      );

      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('tokens');
      expect(result.tokens).toHaveProperty('accessToken');
      expect(result.tokens).toHaveProperty('refreshToken');
      expect(mockUsersRepository.create).toHaveBeenCalled();
    });

    it('should throw ConflictException if email exists', async () => {
      mockUsersRepository.findByEmail.mockResolvedValue(mockUser);

      await expect(
        service.register('user@example.com', 'password123', 'Test'),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('login', () => {
    it('should return user and tokens for valid credentials', async () => {
      mockUsersRepository.findByEmail.mockResolvedValue(mockUser);
      mockUsersRepository.createRefreshToken.mockResolvedValue({});

      const bcrypt = await import('bcrypt');
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);

      const result = await service.login('user@example.com', 'password123');

      expect(result).toHaveProperty('tokens');
      expect(result.tokens.accessToken).toBe('mock-jwt-token');
      expect(result.user.email).toBe('user@example.com');
    });

    it('should throw UnauthorizedException for invalid email', async () => {
      mockUsersRepository.findByEmail.mockResolvedValue(null);

      await expect(
        service.login('wrong@example.com', 'password123'),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException for invalid password', async () => {
      mockUsersRepository.findByEmail.mockResolvedValue(mockUser);
      const bcrypt = await import('bcrypt');
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(false as never);

      await expect(
        service.login('user@example.com', 'wrongpassword'),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('logout', () => {
    it('should revoke refresh token', async () => {
      mockUsersRepository.revokeRefreshToken.mockResolvedValue(true);

      const result = await service.logout('refresh-token');

      expect(result.message).toBe('Logged out successfully');
      expect(mockUsersRepository.revokeRefreshToken).toHaveBeenCalledWith(
        'refresh-token',
      );
    });

    it('should throw BadRequestException for invalid token', async () => {
      mockUsersRepository.revokeRefreshToken.mockResolvedValue(false);

      await expect(service.logout('invalid-token')).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('validateUser', () => {
    it('should return user for valid payload', async () => {
      mockUsersRepository.findById.mockResolvedValue(mockUser);

      const result = await service.validateUser({
        sub: 1,
        email: 'user@example.com',
        role: UserRole.USER,
      });

      expect(result).toMatchObject({
        id: 1,
        email: 'user@example.com',
        name: 'Test User',
        role: UserRole.USER,
      });
    });

    it('should return null for invalid payload', async () => {
      mockUsersRepository.findById.mockResolvedValue(null);

      const result = await service.validateUser({
        sub: 999,
        email: 'unknown@example.com',
        role: UserRole.USER,
      });

      expect(result).toBeNull();
    });
  });
});
