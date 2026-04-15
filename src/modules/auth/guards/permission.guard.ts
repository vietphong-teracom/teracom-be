import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import Redis from 'ioredis';
import { REDIS_CLIENT } from '../../../shared/redis.provider';
import { PERMISSION_KEY, ROLE_KEY } from '../../../decorators/require-permission.decorator';
import { PermissionCheckerService } from '../../users/permission-checker.service';
import { transMessage } from '../../../shared/tran-message';

const CACHE_TTL = 300; // 5 minutes

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly checker: PermissionCheckerService,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSION_KEY,
      [context.getHandler(), context.getClass()],
    );
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLE_KEY,
      [context.getHandler(), context.getClass()],
    );

    // No restriction on this route
    if (!requiredPermissions?.length && !requiredRoles?.length) return true;

    const request = context.switchToHttp().getRequest();
    const user = request.user as { id: number; email: string } | undefined;
    const lang = this._getLang(request);

    if (!user?.id) {
      throw new ForbiddenException(transMessage(lang, 'COMMON.FORBIDDEN'));
    }

    // --- Load permissions from cache or DB ---
    const permCacheKey = `user_perms:${user.id}`;
    const permNames = await this._getCachedOrLoad(
      permCacheKey,
      () => this.checker.getPermissionNames(user.id),
    );

    // super_admin wildcard — bypass everything
    if (permNames.includes('*')) return true;

    // --- Role check ---
    if (requiredRoles?.length) {
      const roleCacheKey = `user_roles:${user.id}`;
      const roleNames = await this._getCachedOrLoad(
        roleCacheKey,
        () => this.checker.getRoleNames(user.id),
      );
      if (requiredRoles.some((r) => roleNames.includes(r))) return true;
    }

    // --- Permission check (OR logic + wildcard per resource) ---
    if (requiredPermissions?.length) {
      const hasPermission = requiredPermissions.some((required) => {
        if (permNames.includes(required)) return true;
        // Check resource wildcard: "news:*" covers "news:create"
        const resource = required.split(':')[0];
        return permNames.includes(`${resource}:*`);
      });

      if (hasPermission) return true;
    }

    throw new ForbiddenException(transMessage(lang, 'COMMON.FORBIDDEN'));
  }

  private async _getCachedOrLoad(
    key: string,
    loader: () => Promise<string[]>,
  ): Promise<string[]> {
    try {
      const cached = await this.redis.get(key);
      if (cached) return JSON.parse(cached) as string[];
    } catch {
      // Redis unavailable — fall through to DB
    }

    const result = await loader();

    try {
      await this.redis.set(key, JSON.stringify(result), 'EX', CACHE_TTL);
    } catch {
      // Redis unavailable — ignore cache write
    }

    return result;
  }

  private _getLang(request: any): string {
    const raw = (request.headers?.['accept-language'] || 'vi').toLowerCase();
    if (raw.startsWith('en')) return 'en';
    if (raw.startsWith('ja')) return 'ja';
    return 'vi';
  }
}
