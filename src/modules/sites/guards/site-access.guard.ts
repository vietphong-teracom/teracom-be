import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import Redis from 'ioredis';
import { IS_PUBLIC_KEY } from '../../../decorators/public.decorator';
import { REDIS_CLIENT } from '../../../shared/redis.provider';
import { UserSite } from '../sites.entity';
import { transMessage } from '../../../shared/tran-message';

const CACHE_TTL = 300; // 5 phút

@Injectable()
export class SiteAccessGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @InjectRepository(UserSite)
    private readonly userSiteRepo: Repository<UserSite>,
    @Inject(REDIS_CLIENT)
    private readonly redis: Redis,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Bypass public routes
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest();
    const siteId: number | null = request['siteId'];
    const lang = this._getLang(request);

    // Không có siteId → route không yêu cầu site context, bỏ qua
    if (siteId === null || siteId === undefined) return true;

    const user = request.user as { id: number } | undefined;
    if (!user?.id) return true; // JwtAuthGuard sẽ xử lý auth

    // Super admin check (permission '*')
    const permCacheKey = `user_perms:${user.id}`;
    try {
      const cached = await this.redis.get(permCacheKey);
      if (cached) {
        const perms: string[] = JSON.parse(cached);
        if (perms.includes('*')) return true;
      }
    } catch {
      // Redis unavailable
    }

    // Load accessible sites với cache
    const sitesCacheKey = `user_sites:${user.id}`;
    let accessibleSiteIds: number[];

    try {
      const cached = await this.redis.get(sitesCacheKey);
      if (cached) {
        accessibleSiteIds = JSON.parse(cached);
      } else {
        accessibleSiteIds = await this._loadAndCacheSiteIds(user.id, sitesCacheKey);
      }
    } catch {
      accessibleSiteIds = await this._loadSiteIdsFromDb(user.id);
    }

    if (!accessibleSiteIds.includes(siteId)) {
      throw new ForbiddenException(transMessage(lang, 'SITES.ACCESS_DENIED'));
    }

    return true;
  }

  private async _loadAndCacheSiteIds(userId: number, cacheKey: string): Promise<number[]> {
    const siteIds = await this._loadSiteIdsFromDb(userId);
    try {
      await this.redis.set(cacheKey, JSON.stringify(siteIds), 'EX', CACHE_TTL);
    } catch {
      // Redis unavailable
    }
    return siteIds;
  }

  private async _loadSiteIdsFromDb(userId: number): Promise<number[]> {
    const userSites = await this.userSiteRepo.find({
      where: { userId },
      select: ['siteId'],
    });
    return userSites.map((us) => us.siteId);
  }

  private _getLang(request: any): string {
    const raw = (request.headers?.['accept-language'] || 'vi').toLowerCase();
    if (raw.startsWith('en')) return 'en';
    if (raw.startsWith('ja')) return 'ja';
    return 'vi';
  }
}
