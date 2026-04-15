import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import Redis from 'ioredis';
import { REDIS_CLIENT } from '../../../shared/redis.provider';

export interface JwtPayload {
  sub: number;
  email: string;
  jti: string;  // JWT ID — dùng để blacklist khi logout
  iat?: number;
  exp?: number;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly config: ConfigService,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('JWT_SECRET'),
    });
  }

  async validate(payload: JwtPayload) {
    if (!payload.sub || !payload.jti) throw new UnauthorizedException();

    // Kiểm tra token có bị blacklist sau logout không
    const blacklisted = await this.redis.get(`blacklist:${payload.jti}`).catch(() => null);
    if (blacklisted) throw new UnauthorizedException();

    return { id: payload.sub, email: payload.email, jti: payload.jti };
  }
}
