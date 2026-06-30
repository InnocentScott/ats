import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AppConfig } from '../config/configuration';
import { AuthUser, JwtAccessPayload } from '../common/types/auth-user';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService<AppConfig, true>) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get('jwt.accessSecret', { infer: true }),
      algorithms: ['HS256'],
    });
  }

  /** Whatever this returns becomes `request.user` (typed AuthUser). */
  validate(payload: JwtAccessPayload): AuthUser {
    if (!payload?.sub || !payload?.tid) {
      throw new UnauthorizedException('Invalid token');
    }
    return {
      userId: payload.sub,
      tenantId: payload.tid,
      email: payload.email,
      role: payload.role,
    };
  }
}
