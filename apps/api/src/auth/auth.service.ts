import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { User } from '@prisma/client';
import * as argon2 from 'argon2';
import { AppConfig } from '../config/configuration';
import {
  AuthUser,
  JwtAccessPayload,
  JwtRefreshPayload,
} from '../common/types/auth-user';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

export interface AuthResult {
  accessToken: string;
  refreshToken: string;
  user: { id: string; name: string; email: string; role: string };
  tenant: { id: string; name: string; slug: string };
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService<AppConfig, true>,
  ) {}

  /** Provisions a new tenant and its first OWNER user (self-service signup). */
  async register(dto: RegisterDto): Promise<AuthResult> {
    const existing = await this.prisma.tenant.findUnique({
      where: { slug: dto.tenantSlug },
    });
    if (existing) {
      throw new ConflictException('That workspace URL is already taken');
    }

    const passwordHash = await argon2.hash(dto.password);

    const { tenant, user } = await this.prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: { name: dto.tenantName, slug: dto.tenantSlug },
      });
      const user = await tx.user.create({
        data: {
          tenantId: tenant.id,
          email: dto.email.toLowerCase(),
          name: dto.name,
          passwordHash,
          role: 'OWNER',
        },
      });
      return { tenant, user };
    });

    const tokens = await this.issueTokens(user);
    return { ...tokens, ...this.shape(user, tenant) };
  }

  async login(dto: LoginDto): Promise<AuthResult> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
      include: { tenant: true },
    });
    // Always run a verification to keep timing roughly constant.
    const valid = user
      ? await argon2.verify(user.passwordHash, dto.password)
      : await argon2
          .hash('placeholder')
          .then(() => false);
    if (!user || !valid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const tokens = await this.issueTokens(user);
    return { ...tokens, ...this.shape(user, user.tenant) };
  }

  /** Exchanges a valid refresh token for a fresh access token. */
  async refresh(refreshToken: string): Promise<{ accessToken: string }> {
    let payload: JwtRefreshPayload;
    try {
      payload = await this.jwt.verifyAsync<JwtRefreshPayload>(refreshToken, {
        secret: this.config.get('jwt.refreshSecret', { infer: true }),
      });
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = await this.prisma.user.findFirst({
      where: { id: payload.sub, tenantId: payload.tid },
    });
    if (!user) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const accessToken = await this.signAccess(user);
    return { accessToken };
  }

  async me(authUser: AuthUser): Promise<{
    user: { id: string; name: string; email: string; role: string };
    tenant: { id: string; name: string; slug: string };
  }> {
    const user = await this.prisma.user.findFirst({
      where: { id: authUser.userId, tenantId: authUser.tenantId },
      include: { tenant: true },
    });
    if (!user) {
      throw new UnauthorizedException();
    }
    return this.shape(user, user.tenant);
  }

  // --- helpers --------------------------------------------------------------

  private async issueTokens(
    user: User,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const [accessToken, refreshToken] = await Promise.all([
      this.signAccess(user),
      this.signRefresh(user),
    ]);
    return { accessToken, refreshToken };
  }

  private signAccess(user: User): Promise<string> {
    const payload: JwtAccessPayload = {
      sub: user.id,
      tid: user.tenantId,
      email: user.email,
      role: user.role,
    };
    return this.jwt.signAsync(payload, {
      secret: this.config.get('jwt.accessSecret', { infer: true }),
      expiresIn: this.config.get('jwt.accessTtl', { infer: true }),
    });
  }

  private signRefresh(user: User): Promise<string> {
    const payload: JwtRefreshPayload = { sub: user.id, tid: user.tenantId };
    return this.jwt.signAsync(payload, {
      secret: this.config.get('jwt.refreshSecret', { infer: true }),
      expiresIn: this.config.get('jwt.refreshTtl', { infer: true }),
    });
  }

  private shape(
    user: User,
    tenant: { id: string; name: string; slug: string },
  ): {
    user: { id: string; name: string; email: string; role: string };
    tenant: { id: string; name: string; slug: string };
  } {
    return {
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      tenant: { id: tenant.id, name: tenant.name, slug: tenant.slug },
    };
  }
}
