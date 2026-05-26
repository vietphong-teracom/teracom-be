import {
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { createHash, randomUUID } from 'crypto';
import Redis from 'ioredis';
import { BaseService } from '../../shared/base.service';
import { transMessage } from '../../shared/tran-message';
import { REDIS_CLIENT } from '../../shared/redis.provider';
import { UsersService } from '../users/users.service';
import { RefreshToken } from './refresh-token.entity';
import { UserSite } from '../sites/sites.entity';
import {
  AuthResponseDto,
  LoginDto,
  LoginResponseDto,
  LogoutDto,
  RefreshTokenDto,
  RegisterDto,
} from './auth.dto';
import { JwtPayload } from './strategies/jwt.strategy';

@Injectable()
export class AuthService extends BaseService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
    private readonly usersService: UsersService,
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepo: Repository<RefreshToken>,
    @InjectRepository(UserSite)
    private readonly userSiteRepo: Repository<UserSite>,
    @Inject(REDIS_CLIENT)
    private readonly redis: Redis,
  ) {
    super();
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Public API
  // ──────────────────────────────────────────────────────────────────────────

  async register(dto: RegisterDto, lang: string): Promise<LoginResponseDto> {
    const user = await this.usersService.create(
      { email: dto.email, password: dto.password, fullName: dto.fullName },
      lang,
    );
    // Reload user to ensure roles.permissions are available
    const fullUser = await this.usersService.findOne(user.id, lang);
    const { accessToken, refreshToken } = await this._issueTokens(user.id, user.email);
    const accessibleSites = await this._loadAccessibleSites(user.id);
    const permissionSet = new Set<string>();
    for (const r of fullUser.roles ?? []) {
      for (const p of r.permissions ?? []) {
        if (p?.name) permissionSet.add(p.name);
      }
    }
    return {
      accessToken,
      refreshToken,
      user: {
        id: fullUser.id,
        email: fullUser.email,
        fullName: fullUser.fullName,
        roles: (fullUser.roles ?? []).map((r) => ({ id: r.id, name: r.name, displayName: r.displayName })),
        permissions: Array.from(permissionSet),
      },
      accessibleSites,
    };
  }

  async login(dto: LoginDto, lang: string): Promise<LoginResponseDto> {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedException(transMessage(lang, 'AUTH.INVALID_CREDENTIALS'));
    }
    if (!user.isActive) {
      throw new UnauthorizedException(transMessage(lang, 'AUTH.UNAUTHORIZED'));
    }
    const valid = await this.usersService.validatePassword(dto.password, user.password);
    if (!valid) {
      throw new UnauthorizedException(transMessage(lang, 'AUTH.INVALID_CREDENTIALS'));
    }

    const { accessToken, refreshToken } = await this._issueTokens(user.id, user.email);
    const accessibleSites = await this._loadAccessibleSites(user.id);
    const permissionSet = new Set<string>();
    for (const r of user.roles ?? []) {
      for (const p of r.permissions ?? []) {
        if (p?.name) permissionSet.add(p.name);
      }
    }
    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        roles: (user.roles ?? []).map((r) => ({ id: r.id, name: r.name, displayName: r.displayName })),
        permissions: Array.from(permissionSet),
      },
      accessibleSites,
    };
  }

  async refresh(dto: RefreshTokenDto, lang: string): Promise<AuthResponseDto> {
    // 1. Verify chữ ký JWT của refresh token
    let payload: { sub: number; email: string; exp?: number };
    try {
      payload = this.jwtService.verify(dto.refreshToken, {
        secret: this.config.get<string>('JWT_REFRESH_SECRET'),
      });
    } catch {
      throw new UnauthorizedException(transMessage(lang, 'AUTH.REFRESH_TOKEN_INVALID'));
    }

    // 2. Kiểm tra token có tồn tại trong DB và chưa bị thu hồi
    const tokenHash = this._hashToken(dto.refreshToken);
    const stored = await this.refreshTokenRepo.findOne({
      where: { tokenHash, userId: payload.sub },
    });

    if (!stored || stored.isRevoked || stored.expiresAt < new Date()) {
      throw new UnauthorizedException(transMessage(lang, 'AUTH.REFRESH_TOKEN_INVALID'));
    }

    // 3. Xóa token cũ (token rotation — chống replay attack)
    await this.refreshTokenRepo.delete(stored.id);

    // 4. Cấp cặp token mới
    return this._issueTokens(payload.sub, payload.email);
  }

  async logout(
    userId: number,
    accessToken: string,
    dto: LogoutDto,
    lang: string,
  ): Promise<void> {
    // 1. Blacklist access token trong Redis (TTL = thời gian còn lại của token)
    try {
      const decoded = this.jwtService.decode(accessToken) as JwtPayload | null;
      if (decoded?.jti && decoded?.exp) {
        const remainingTtl = decoded.exp - Math.floor(Date.now() / 1000);
        if (remainingTtl > 0) {
          await this.redis.set(`blacklist:${decoded.jti}`, '1', 'EX', remainingTtl);
        }
      }
    } catch {
      // Không block logout nếu Redis lỗi
    }

    // 2. Thu hồi refresh token
    if (dto.refreshToken) {
      // Thu hồi đúng token được truyền vào (logout 1 thiết bị)
      const tokenHash = this._hashToken(dto.refreshToken);
      await this.refreshTokenRepo.update(
        { tokenHash, userId },
        { isRevoked: true },
      );
    } else {
      // Thu hồi tất cả refresh token của user (logout mọi thiết bị)
      await this.refreshTokenRepo.update({ userId }, { isRevoked: true });
    }
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Private helpers
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * Tạo cặp access token + refresh token, lưu refresh token vào DB.
   * Access token chứa jti (JWT ID) để có thể blacklist khi logout.
   */
  private async _issueTokens(
    userId: number,
    email: string,
  ): Promise<AuthResponseDto> {
    const jti = randomUUID();
    const accessToken = this.jwtService.sign({ sub: userId, email, jti });

    const refreshToken = this.jwtService.sign(
      { sub: userId, email },
      {
        secret: this.config.get<string>('JWT_REFRESH_SECRET'),
        expiresIn: this.config.get<string>('JWT_REFRESH_EXPIRES_IN') || '30d',
      },
    );

    await this._saveRefreshToken(userId, refreshToken);
    return { accessToken, refreshToken };
  }

  /** Lưu hash của refresh token vào DB */
  private async _saveRefreshToken(userId: number, refreshToken: string): Promise<void> {
    const tokenHash = this._hashToken(refreshToken);
    const decoded = this.jwtService.decode(refreshToken) as { exp?: number } | null;
    const expiresAt = decoded?.exp
      ? new Date(decoded.exp * 1000)
      : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // fallback: 30 ngày

    await this.refreshTokenRepo.save(
      this.refreshTokenRepo.create({ userId, tokenHash, expiresAt }),
    );
  }

  /** SHA-256 của raw token — không bao giờ lưu token gốc xuống DB */
  private _hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  /** Load danh sách sites user có quyền truy cập */
  private async _loadAccessibleSites(
    userId: number,
  ): Promise<{ id: number; name: string; slug: string }[]> {
    const userSites = await this.userSiteRepo.find({
      where: { userId },
      relations: ['site'],
    });
    return userSites
      .filter((us) => us.site?.isActive)
      .map((us) => ({ id: us.site.id, name: us.site.name, slug: us.site.slug }));
  }
}
