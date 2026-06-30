import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';
import { AppConfig } from '../config/configuration';

describe('AuthService', () => {
  let service: AuthService;
  let prisma: {
    tenant: { findUnique: jest.Mock };
    user: { findUnique: jest.Mock };
  };

  beforeEach(() => {
    prisma = {
      tenant: { findUnique: jest.fn() },
      user: { findUnique: jest.fn() },
    };
    const jwt = { signAsync: jest.fn().mockResolvedValue('tok') } as unknown as JwtService;
    const config = {
      get: jest.fn().mockReturnValue('secret'),
    } as unknown as ConfigService<AppConfig, true>;

    service = new AuthService(prisma as unknown as PrismaService, jwt, config);
  });

  it('rejects login for an unknown user', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    await expect(
      service.login({ email: 'nobody@x.test', password: 'whatever' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rejects registration when the workspace slug is taken', async () => {
    prisma.tenant.findUnique.mockResolvedValue({ id: 't1', slug: 'acme' });
    await expect(
      service.register({
        tenantName: 'Acme',
        tenantSlug: 'acme',
        name: 'A',
        email: 'a@acme.test',
        password: 'password123',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});
