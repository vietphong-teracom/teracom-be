import { SetMetadata } from '@nestjs/common';

export const PERMISSION_KEY = 'requiredPermission';
export const ROLE_KEY = 'requiredRoles';

/**
 * Require at least one of the listed permission slugs (resource:action).
 * Must be used together with @UseGuards(PermissionGuard).
 *
 * @example
 *   @UseGuards(PermissionGuard)
 *   @RequirePermission('news:create')
 *   @Post()
 *   create() {}
 *
 *   // OR logic — user needs at least one:
 *   @RequirePermission('news:create', 'news:update')
 */
export const RequirePermission = (...permissions: string[]) =>
  SetMetadata(PERMISSION_KEY, permissions);

/**
 * Require at least one of the listed role slugs.
 * Short-circuits permission check when role matches.
 *
 * @example
 *   @UseGuards(PermissionGuard)
 *   @RequireRoles('super_admin', 'admin')
 */
export const RequireRoles = (...roles: string[]) =>
  SetMetadata(ROLE_KEY, roles);
